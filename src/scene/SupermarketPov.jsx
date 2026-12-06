import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { weightAt } from './poses.js';
import { scanStateAt } from './cameraScan.js';
import TicketHand from './TicketHand.jsx';

const BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BG_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    // Funde suavemente hacia transparente en el 44 % izquierdo para preservar la legibilidad del texto.
    float leftFade = smoothstep(0.30, 0.50, vUv.x);
    float edgeV = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float alpha = leftFade * edgeV * uOpacity * 0.94;
    gl_FragColor = vec4(tex.rgb, alpha);
  }
`;

function buildCurvedTicketGeometry() {
  const geo = new THREE.PlaneGeometry(1.12, 1.98, 10, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const bend = Math.cos((x / 0.56) * (Math.PI * 0.38)) * 0.045 - Math.pow(y / 0.99, 2) * 0.03;
    pos.setZ(i, bend);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildFrustumGeometry() {
  // Conecta la lente trasera del teléfono (pose 4) con las 4 esquinas del ticket en [3.40, 0.28, -0.72].
  const camOrigin = new THREE.Vector3(2.05, 0.72, 0.78);
  const corners = [
    new THREE.Vector3(2.86, 1.23, -0.62),
    new THREE.Vector3(3.92, 1.25, -0.78),
    new THREE.Vector3(2.88, -0.67, -0.62),
    new THREE.Vector3(3.94, -0.65, -0.78),
  ];
  const pts = [];
  corners.forEach((c) => {
    pts.push(camOrigin, c);
  });
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Escena POV en supermercado (góndola + carrito + ticket real sostenido por la mano derecha + haz de escaneo). */
export default function SupermarketPov({ progress, index }) {
  const root = useRef();
  const backdrop = useRef();
  const backdropMat = useRef();
  const ticketGroup = useRef();
  const scanBar = useRef();
  const frustumMat = useRef();
  const reducedMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  const [povTex, ticketTex] = useTexture([
    '/scenes/supermarket-pov.png',
    '/scenes/ticket-real.png',
  ]);

  useMemo(() => {
    povTex.colorSpace = THREE.SRGBColorSpace;
    ticketTex.colorSpace = THREE.SRGBColorSpace;
  }, [povTex, ticketTex]);

  const bgUniforms = useMemo(
    () => ({
      uMap: { value: povTex },
      uOpacity: { value: 0 },
    }),
    [povTex],
  );

  const ticketGeo = useMemo(buildCurvedTicketGeometry, []);
  const frustumGeo = useMemo(buildFrustumGeometry, []);

  useFrame((state, dt) => {
    const w = weightAt(progress.current, index);
    const g = root.current;
    g.visible = w > 0.01;
    if (!g.visible) return;

    const elapsed = reducedMotion ? 2.2 : state.clock.elapsedTime;
    const scan = scanStateAt(elapsed);
    const { x: px, y: py } = state.pointer;

    if (backdropMat.current) {
      backdropMat.current.uniforms.uOpacity.value = w;
    }

    if (backdrop.current) {
      const targetX = -px * 0.25 + Math.sin(elapsed * 0.6) * 0.04;
      const targetY = -py * 0.14 + Math.cos(elapsed * 0.8) * 0.03;
      backdrop.current.position.x = THREE.MathUtils.damp(backdrop.current.position.x, targetX, 5, dt);
      backdrop.current.position.y = THREE.MathUtils.damp(backdrop.current.position.y, targetY, 5, dt);
    }

    if (ticketGroup.current) {
      const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.025;
      const slideIn = (1 - w) * 1.4;
      ticketGroup.current.position.x = THREE.MathUtils.damp(ticketGroup.current.position.x, 3.40 + slideIn, 6, dt);
      ticketGroup.current.position.y = THREE.MathUtils.damp(ticketGroup.current.position.y, 0.28 + floatY, 6, dt);
      ticketGroup.current.rotation.y = -0.22 + px * 0.08;
    }

    if (scanBar.current) {
      const activeSweep = scan.phase === 'aiming' || scan.phase === 'locking';
      scanBar.current.visible = activeSweep || scan.flash > 0.05;
      scanBar.current.position.y = 0.86 - scan.scanLineY * 1.72;
      scanBar.current.material.opacity = w * (scan.flash > 0.05 ? 0.85 : 0.62);
    }

    if (frustumMat.current) {
      frustumMat.current.opacity = w * (0.18 + scan.flash * 0.42);
    }
  });

  return (
    <group ref={root} visible={false}>
      {/* Fondo POV de góndola y carrito en supermercado */}
      <mesh ref={backdrop} position={[0, 0, -3.8]}>
        <planeGeometry args={[18.5, 10.4]} />
        <shaderMaterial
          ref={backdropMat}
          vertexShader={BG_VERT}
          fragmentShader={BG_FRAG}
          uniforms={bgUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Ticket físico curvo sostenido en pinza por la mano derecha */}
      <group ref={ticketGroup} position={[3.40, 0.28, -0.72]} rotation={[0.04, -0.22, -0.04]}>
        <mesh geometry={ticketGeo}>
          <meshStandardMaterial map={ticketTex} roughness={0.82} metalness={0.02} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={scanBar} position={[0, 0, 0.065]}>
          <planeGeometry args={[1.06, 0.055]} />
          <meshBasicMaterial color="#2787FF" transparent opacity={0.62} depthWrite={false} />
        </mesh>
        <TicketHand />
      </group>

      {/* Rayos azules de encuadre entre el teléfono y el ticket */}
      <lineSegments geometry={frustumGeo}>
        <lineBasicMaterial ref={frustumMat} color="#0057FF" transparent opacity={0.18} />
      </lineSegments>
    </group>
  );
}

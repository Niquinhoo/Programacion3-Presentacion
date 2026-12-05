import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHONE_POSES, poseAt, weightAt } from './poses.js';

const BLUE = '#0057FF';
const EXPENSES = [
  ['Supermercado', '$ 18.450'],
  ['Transporte', '$ 2.300'],
  ['Farmacia', '$ 6.120'],
  ['Café', '$ 3.900'],
];

// iPhone 18 Pro: 150,0 × 71,9 × 8,75 mm (ficha de Apple). 150 mm = 3,1 unidades de escena.
const MM = 3.1 / 150;
const W = 71.9 * MM;
const H = 150 * MM;
const D = 8.75 * MM;
const CORNER = 12 * MM;
const EDGE = 1.4 * MM; // canto redondeado del marco de aluminio
const SCREEN_W = W - 2 * 2.4 * MM; // borde negro de ~1,2 mm + curva del vidrio
const SCREEN_H = SCREEN_W * (2622 / 1206); // resolución nativa del panel
const PLATEAU_H = 38 * MM; // meseta de cámaras a todo el ancho (estimada de filtraciones)
const PLATEAU_D = 2.6 * MM;
const BACK = -D / 2 - PLATEAU_D; // cara trasera de la meseta

const ALUMINUM = { color: '#34548A', metalness: 0.75, roughness: 0.34 }; // azul profundo anodizado

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Losa con esquinas redondeadas en planta y canto biselado; su cara frontal queda en z = 0.
function slab(w, h, r, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, r - bevel), {
    depth: depth - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 32,
  });
  g.translate(0, 0, -(depth - bevel));
  return g;
}

// Plano redondeado con UV 0..1, para que la textura de la pantalla no se deforme.
function panel(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 32);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

// Pantalla de ExpenseTracker dibujada en un canvas 2D: tamaño fijo, sin CSS3D.
function useScreenTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 603;
    c.height = 1311;
    const g = c.getContext('2d');
    g.fillStyle = '#F4F5F7';
    g.fillRect(0, 0, c.width, c.height);
    // Barra de estado a los costados de la Dynamic Island.
    g.fillStyle = '#0B1220';
    g.font = '600 30px system-ui';
    g.fillText('9:41', 70, 72);
    g.beginPath();
    g.roundRect(486, 50, 50, 24, 7);
    g.fill();
    g.translate(30, 80);
    g.font = '600 48px system-ui';
    g.fillText('Gastos', 40, 130);
    g.fillStyle = BLUE;
    g.beginPath();
    g.roundRect(40, 170, 463, 210, 34);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '400 30px system-ui';
    g.fillText('Total del mes', 72, 232);
    g.font = '700 68px system-ui';
    g.fillText('$ 30.770', 72, 330);
    EXPENSES.forEach(([name, amount], i) => {
      const y = 420 + i * 136;
      g.fillStyle = '#fff';
      g.beginPath();
      g.roundRect(40, y, 463, 116, 26);
      g.fill();
      g.fillStyle = '#0B1220';
      g.font = '500 32px system-ui';
      g.fillText(name, 72, y + 70);
      g.textAlign = 'right';
      g.fillText(amount, 471, y + 70);
      g.textAlign = 'left';
    });
    g.fillStyle = BLUE;
    g.beginPath();
    g.arc(440, 1060, 54, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '300 76px system-ui';
    g.fillText('+', 417, 1086);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

// Botones laterales: [x del lado, centro y, largo]. Izquierda: Acción y volumen; derecha: lateral y Control de Cámara.
const BUTTONS = [
  [-1, 1.0, 0.13],
  [-1, 0.72, 0.24],
  [-1, 0.44, 0.24],
  [1, 0.62, 0.4],
];

// Cámaras vistas de atrás arriba a la izquierda = x positiva del modelo.
const PLATEAU_Y = H / 2 - EDGE - PLATEAU_H / 2;
const LENSES = [
  [0.47, PLATEAU_Y + 0.19],
  [0.47, PLATEAU_Y - 0.19],
  [0.15, PLATEAU_Y],
];

function Lens({ x, y }) {
  return (
    <group position={[x, y, BACK]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 48]} />
        <meshStandardMaterial {...ALUMINUM} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.024, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.045, 48]} />
        <meshStandardMaterial color="#07080C" metalness={0.3} roughness={0.05} />
      </mesh>
      <mesh position={[0, -0.047, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.055, 32]} />
        <meshStandardMaterial color="#2A3A6E" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// Lo que pasa por la pantalla: la recorrida real de la PWA (scripts/record-app.mjs) y un clip por paso del
// escáner (HyperFrames, hyperframes/compositions/paso-N.html). Se precargan todos para cambiar sin cortes.
const CLIPS = ['app-demo', 'escaner-01', 'escaner-02', 'escaner-03', 'escaner-04', 'escaner-05'];

function useClips() {
  const clips = useMemo(
    () =>
      CLIPS.map((name) => {
        const video = Object.assign(document.createElement('video'), { src: `/clips/${name}.mp4`, muted: true, loop: true, playsInline: true, preload: 'auto' });
        const texture = new THREE.VideoTexture(video);
        texture.colorSpace = THREE.SRGBColorSpace;
        return { video, texture };
      }),
    [],
  );
  useEffect(
    () => () =>
      clips.forEach(({ video, texture }) => {
        video.pause();
        video.removeAttribute('src');
        texture.dispose();
      }),
    [clips],
  );
  return clips;
}

function IPhone({ screenMaterial, screen }) {
  const geo = useMemo(
    () => ({
      body: slab(W, H, CORNER, D, EDGE),
      plateau: slab(W - 2 * EDGE, PLATEAU_H, CORNER - EDGE, PLATEAU_D + 0.01, 0.012),
      glass: panel(W - 2 * EDGE, H - 2 * EDGE, CORNER - EDGE),
      screen: panel(SCREEN_W, SCREEN_H, CORNER - 2.4 * MM),
      island: panel(0.24, 0.072, 0.036), // la del 18 Pro es más angosta que la del 17
    }),
    [],
  );

  return (
    <group>
      {/* Marco de aluminio: la losa queda centrada en z */}
      <mesh geometry={geo.body} position={[0, 0, D / 2]}>
        <meshStandardMaterial {...ALUMINUM} />
      </mesh>

      {/* Frente: vidrio negro, pantalla y Dynamic Island */}
      <mesh geometry={geo.glass} position={[0, 0, D / 2 + 0.001]}>
        <meshStandardMaterial color="#050608" metalness={0.2} roughness={0.08} />
      </mesh>
      <mesh geometry={geo.screen} position={[0, 0, D / 2 + 0.002]}>
        {/* Hasta que el video tiene imagen se ve la pantalla dibujada */}
        <meshBasicMaterial ref={screenMaterial} map={screen} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.island} position={[0, SCREEN_H / 2 - 0.085, D / 2 + 0.003]}>
        <meshBasicMaterial color="#000" />
      </mesh>

      {BUTTONS.map(([side, y, len]) => (
        <RoundedBox key={y} args={[0.03, len, 0.07]} radius={0.012} position={[side * (W / 2 + 0.006), y, 0]}>
          <meshStandardMaterial {...ALUMINUM} roughness={0.25} />
        </RoundedBox>
      ))}
      {/* Control de Cámara: zafiro al ras del marco */}
      <RoundedBox args={[0.02, 0.26, 0.07]} radius={0.008} position={[W / 2 + 0.002, -0.55, 0]}>
        <meshStandardMaterial color="#0C1220" metalness={0.4} roughness={0.08} />
      </RoundedBox>

      {/* Dorso: meseta de cámaras, tres lentes, flash, LiDAR y micrófono */}
      <mesh geometry={geo.plateau} position={[0, PLATEAU_Y, -D / 2 + 0.01]}>
        <meshStandardMaterial {...ALUMINUM} />
      </mesh>
      {LENSES.map(([x, y]) => (
        <Lens key={y + x} x={x} y={y} />
      ))}
      <mesh position={[-0.46, PLATEAU_Y + 0.17, BACK - 0.001]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.07, 32]} />
        <meshStandardMaterial color="#F4EBD2" emissive="#6E6550" roughness={0.3} />
      </mesh>
      <mesh position={[-0.46, PLATEAU_Y - 0.17, BACK - 0.001]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.07, 32]} />
        <meshStandardMaterial color="#08090C" roughness={0.1} />
      </mesh>
      <mesh position={[-0.2, PLATEAU_Y + 0.25, BACK - 0.001]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.016, 16]} />
        <meshBasicMaterial color="#000" />
      </mesh>

      {/* Base: USB-C y rejillas de parlante/micrófono */}
      <RoundedBox args={[0.19, 0.02, 0.065]} radius={0.009} position={[0, -H / 2 + 0.006, 0]}>
        <meshStandardMaterial color="#050608" />
      </RoundedBox>
      {[-1, 1].flatMap((side) =>
        [0, 1, 2, 3, 4].map((i) => (
          <mesh key={`${side}${i}`} position={[side * (0.22 + i * 0.045), -H / 2 + 0.006, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.02, 12]} />
            <meshBasicMaterial color="#000" />
          </mesh>
        )),
      )}
    </group>
  );
}

// Capas que se separan detrás del teléfono en la diapositiva React vs React Native.
const LAYERS = [
  { label: 'Tu código React', color: BLUE },
  { label: 'react-dom  |  react-native', color: '#5B8CFF' },
  { label: 'DOM del navegador  |  vistas nativas', color: '#B9CCFF' },
];

export default function Phone({ progress, step, flow }) {
  const group = useRef();
  const layers = useRef([]);
  const screen = useScreenTexture();
  const screenMaterial = useRef();
  const clips = useClips();
  const playing = useRef(-1);

  useFrame((state, dt) => {
    const t = progress.current;
    const p = poseAt(PHONE_POSES, t);
    const g = group.current;
    const float = Math.sin(state.clock.elapsedTime * 1.2) * 0.05;
    // El teléfono sigue un poco al puntero: invita a mirarlo de costado.
    const { x: px, y: py } = state.pointer;
    const damp = (from, to) => THREE.MathUtils.damp(from, to, 5, dt);
    g.position.x = damp(g.position.x, p.x);
    g.position.y = damp(g.position.y, p.y + float);
    g.position.z = damp(g.position.z, p.z);
    g.rotation.x = damp(g.rotation.x, p.rx - py * 0.18);
    g.rotation.y = damp(g.rotation.y, p.ry + px * 0.3);
    g.rotation.z = damp(g.rotation.z, p.rz);
    g.scale.setScalar(damp(g.scale.x, p.s));

    // En la diapositiva de pasos, el clip del paso actual (vuelve a empezar al cambiar); en el resto, la recorrida.
    const want = Math.abs(t - flow) < 0.5 ? 1 + step.current : 0;
    if (want !== playing.current) {
      clips[playing.current]?.video.pause();
      clips[want].video.currentTime = 0;
      clips[want].video.play().catch(() => {});
      playing.current = want;
    }
    const m = screenMaterial.current;
    const map = clips[want].video.readyState >= 2 ? clips[want].texture : screen;
    if (m.map !== map) {
      m.map = map;
      m.needsUpdate = true;
    }

    const explode = weightAt(t, 2);
    layers.current.forEach((m, i) => {
      if (!m) return;
      m.position.z = BACK - 0.08 - explode * (i + 1) * 0.55;
      m.visible = explode > 0.02;
      m.children.forEach((c) => c.material && (c.material.opacity = explode * 0.9));
    });
  });

  // Arranca de espaldas y abajo: al cargar, gira y sube hasta la pose de la portada.
  return (
    <group ref={group} position={[2.7, -1.5, 0]} rotation={[0, -Math.PI, 0]}>
      <IPhone screen={screen} screenMaterial={screenMaterial} />
      {LAYERS.map((l, i) => (
        <group key={l.label} ref={(el) => (layers.current[i] = el)}>
          <mesh>
            <planeGeometry args={[SCREEN_W, SCREEN_H]} />
            <meshBasicMaterial color={l.color} transparent opacity={0} side={THREE.DoubleSide} />
          </mesh>
          <Text position={[0, 1.7 + i * 0.22, 0]} fontSize={0.12} color="#0B1220" anchorX="center" material-transparent>
            {l.label}
          </Text>
        </group>
      ))}
    </group>
  );
}

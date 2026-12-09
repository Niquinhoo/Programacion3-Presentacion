import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Line, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { weightAt } from './poses.js';
import { FLOWS, NODES, ZONES, hopAt } from './requestFlows.js';
import { clampStep } from '../stepper.js';

const BLUE = '#0057FF';
const SKY = '#6AA8FF';
const INK = '#0B1220';
const MUTED = '#5B6475';
const IDLE = '#C9D3E6';
const BOLD = '/fonts/PlusJakartaSans_700Bold.ttf';
const MONO = '/fonts/JetBrainsMono_500Medium.ttf';
const TOP = 0.42; // altura de salida y llegada de los paquetes sobre cada bloque
const ARC = 0.9;

const at = (id) => new THREE.Vector3(NODES[id].x, TOP, NODES[id].z);

// Arco entre dos nodos: sube en el medio para que los paquetes no atraviesen los bloques.
function arcPoint(a, b, k, out) {
  out.lerpVectors(a, b, k);
  out.y += Math.sin(Math.PI * k) * ARC;
  return out;
}

function arcPoints(a, b) {
  const tmp = new THREE.Vector3();
  return Array.from({ length: 24 }, (_, i) => arcPoint(a, b, i / 23, tmp).clone());
}

/** Diagrama isométrico: cómo viajan las peticiones de la PWA entre teléfono, Worker y nube. */
export default function RequestFlows({ progress, index, flow }) {
  const root = useRef();
  const packet = useRef();
  const halo = useRef();
  const nodeRefs = useRef({});
  const started = useRef(0);
  const [hop, setHop] = useState(-1);
  const reducedMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  const current = FLOWS[clampStep(flow, FLOWS.length)];
  const involved = useMemo(() => new Set(current.hops.flatMap((h) => [h.from, h.to])), [current]);
  const edges = useMemo(() => {
    const seen = new Map();
    for (const h of current.hops) {
      const key = [h.from, h.to].sort().join('-');
      if (!seen.has(key)) seen.set(key, arcPoints(at(h.from), at(h.to)));
    }
    return [...seen.values()];
  }, [current]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const w = weightAt(progress.current, index);
    const g = root.current;
    g.visible = w > 0.02;
    if (!g.visible) {
      started.current = state.clock.elapsedTime;
      return;
    }
    g.position.y = THREE.MathUtils.damp(g.position.y, -0.4 - (1 - w) * 2.2, 6, dt);

    // Cada flujo arranca desde su primer salto al elegirlo o al entrar en la diapositiva.
    if (started.current < 0) started.current = state.clock.elapsedTime;
    const elapsed = reducedMotion ? 0.5 : state.clock.elapsedTime - started.current;
    const { index: i, k } = hopAt(current.hops.length, elapsed);
    if (i !== hop) setHop(i);

    const p = packet.current;
    p.visible = i >= 0;
    halo.current.visible = i >= 0;
    if (i >= 0) {
      const h = current.hops[i];
      const eased = k * k * (3 - 2 * k);
      arcPoint(at(h.from), at(h.to), eased, tmp);
      p.position.copy(tmp);
      halo.current.position.copy(tmp);
      halo.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 9) * 0.15);
      p.material.color.set(h.reply ? SKY : BLUE);
    }

    // El bloque que recibe el paquete late al llegar.
    for (const [id, mesh] of Object.entries(nodeRefs.current)) {
      const target = i >= 0 && current.hops[i].to === id && k > 0.8 ? 1.1 : 1;
      mesh.scale.setScalar(THREE.MathUtils.damp(mesh.scale.x, target, 10, dt));
    }
  });

  // Al cambiar de flujo, reinicia el recorrido.
  const lastFlow = useRef(flow);
  if (lastFlow.current !== flow) {
    lastFlow.current = flow;
    started.current = -1;
  }

  const active = hop >= 0 ? current.hops[hop] : null;

  return (
    <group ref={root} position={[2.85, -2.8, -0.6]} rotation={[0.6, -0.72, 0]} scale={0.74} visible={false}>
      {ZONES.map((z) => (
        <group key={z.id} position={[z.x, 0, z.z]}>
          <RoundedBox args={[z.w, 0.08, z.d]} radius={0.04} smoothness={2} position={[0, -0.04, 0]}>
            <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
          </RoundedBox>
          <Text
            font={MONO}
            fontSize={0.13}
            color={MUTED}
            position={[0, 0.01, z.d / 2 - 0.16]}
            rotation={[-Math.PI / 2, 0, 0]}
            anchorX="center"
          >
            {z.label}
          </Text>
        </group>
      ))}

      {Object.entries(NODES).map(([id, n]) => {
        const on = involved.has(id);
        return (
          <group key={id} position={[n.x, 0, n.z]} ref={(m) => { if (m) nodeRefs.current[id] = m; }}>
            <RoundedBox args={[0.72, 0.3, 0.72]} radius={0.08} smoothness={3} position={[0, 0.15, 0]}>
              <meshStandardMaterial color="#F7F9FD" roughness={0.6} />
            </RoundedBox>
            <RoundedBox args={[0.6, 0.05, 0.6]} radius={0.02} smoothness={2} position={[0, 0.32, 0]}>
              <meshStandardMaterial color={on ? BLUE : IDLE} roughness={0.5} />
            </RoundedBox>
            <Billboard position={[0, 0.78, 0]}>
              <Text font={BOLD} fontSize={0.17} color={on ? INK : MUTED} anchorY="bottom" outlineWidth={0.012} outlineColor="#F4F5F7">
                {n.label}
              </Text>
              <Text font={MONO} fontSize={0.1} color={MUTED} anchorY="top" position={[0, -0.02, 0]} outlineWidth={0.01} outlineColor="#F4F5F7">
                {n.sub}
              </Text>
            </Billboard>
          </group>
        );
      })}

      {edges.map((points, i) => (
        <Line key={`${current.id}-${i}`} points={points} color={BLUE} lineWidth={1.4} dashed dashSize={0.09} gapSize={0.07} transparent opacity={0.45} />
      ))}

      <mesh ref={halo} visible={false}>
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshBasicMaterial color={BLUE} transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh ref={packet} visible={false}>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial color={BLUE} />
      </mesh>

      {/* Rótulo fijo sobre el fondo del diagrama: no se pisa con los nombres de los nodos */}
      {active && (
        <Billboard position={[0.2, 1.5, -2.6]}>
          <Text font={MONO} fontSize={0.2} color={active.reply ? '#2F6FD6' : BLUE} anchorY="bottom" outlineWidth={0.02} outlineColor="#F4F5F7">
            {`${hop + 1}/${current.hops.length} · ${active.label}`}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

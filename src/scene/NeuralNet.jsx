import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { weightAt } from './poses.js';

const LAYERS = [5, 8, 8, 4]; // entrada (píxeles) → capas ocultas → salida (texto)
const BLUE = new THREE.Color('#0057FF');
const IDLE = new THREE.Color('#C9D3E6');

function buildNet() {
  const nodes = [];
  LAYERS.forEach((count, l) => {
    for (let i = 0; i < count; i++) {
      nodes.push({ l, pos: new THREE.Vector3((l - 1.5) * 1.5, (i - (count - 1) / 2) * 0.48, 0) });
    }
  });
  const segments = [];
  for (const a of nodes) for (const b of nodes) if (b.l === a.l + 1) segments.push(a.pos, b.pos);
  return { nodes, edges: new THREE.BufferGeometry().setFromPoints(segments) };
}

export default function NeuralNet({ progress, index }) {
  const group = useRef();
  const spheres = useRef([]);
  const { nodes, edges } = useMemo(buildNet, []);

  useFrame((state, dt) => {
    const w = weightAt(progress.current, index);
    const g = group.current;
    g.visible = w > 0.01;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, (0.3 + w * 0.7) * 0.85, 6, dt));
    g.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.25;
    // Una onda recorre las capas de izquierda a derecha: así "se ve" la propagación hacia adelante.
    const wave = (state.clock.elapsedTime * 1.6) % (LAYERS.length + 1);
    spheres.current.forEach((m, i) => {
      const k = Math.max(0, 1 - Math.abs(wave - nodes[i].l - 0.5));
      m.material.color.copy(IDLE).lerp(BLUE, k);
      m.scale.setScalar(1 + k * 0.5);
    });
  });

  return (
    <group ref={group} position={[2.6, 0.75, 0]}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#9AA8C2" transparent opacity={0.35} />
      </lineSegments>
      {nodes.map((n, i) => (
        <mesh key={i} position={n.pos} ref={(el) => (spheres.current[i] = el)}>
          <sphereGeometry args={[0.11, 24, 24]} />
          <meshStandardMaterial color="#C9D3E6" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { weightAt } from './poses.js';
import { W, D } from './IPhoneModel.jsx';

const SKIN = { color: '#E4C4B2', roughness: 0.62, metalness: 0.04 };
const SLEEVE = { color: '#1E293B', roughness: 0.78, metalness: 0.05 };

// Bloque redondeado: cada pieza de la mano es uno, así se corrige moviendo un solo número.
export function Block({ size, position, rotation, material = SKIN }) {
  return (
    <RoundedBox args={size} radius={Math.min(...size) * 0.3} smoothness={3} position={position} rotation={rotation}>
      <meshStandardMaterial {...material} />
    </RoundedBox>
  );
}

const BACK_Z = -D / 2 - 0.12;
const LEFT = -W / 2;

/** Mano izquierda en bloques (palma + pulgar, sin dedos) sosteniendo el teléfono desde atrás. */
export default function HandGrip({ progress, index }) {
  const group = useRef();

  useFrame((_, dt) => {
    const w = weightAt(progress.current, index);
    const g = group.current;
    g.visible = w > 0.02;
    if (!g.visible) return;
    g.position.y = THREE.MathUtils.damp(g.position.y, (1 - w) * -2.6, 7, dt);
    g.position.x = THREE.MathUtils.damp(g.position.x, (1 - w) * -0.9, 7, dt);
  });

  return (
    <group ref={group} visible={false}>
      {/* Palma detrás de la mitad inferior; asoma por el canto derecho como una manopla cerrada */}
      <Block size={[1.3, 1.05, 0.24]} position={[0.2, -0.82, BACK_Z]} rotation={[0, 0, 0.06]} />

      {/* Pulgar apoyado sobre el canto izquierdo, sin entrar en la pantalla */}
      <Block size={[0.34, 0.5, 0.3]} position={[LEFT - 0.02, -1.0, -0.06]} rotation={[0, 0, 0.2]} />
      <Block size={[0.17, 0.46, 0.17]} position={[LEFT - 0.05, -0.6, 0.04]} rotation={[0.15, 0, -0.08]} />

      {/* Muñeca → manga hacia abajo */}
      <group position={[0.1, -1.45, BACK_Z - 0.02]} rotation={[0.14, 0, -0.18]}>
        <Block size={[0.62, 0.6, 0.34]} position={[0, -0.2, 0]} />
        <Block size={[0.78, 1.3, 0.44]} position={[0, -1.1, 0]} material={SLEEVE} />
      </group>
    </group>
  );
}

import { useMemo, useRef } from 'react';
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

// Pantalla de ExpenseTracker dibujada en un canvas 2D: tamaño fijo, sin CSS3D.
function useScreenTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 540;
    c.height = 1170;
    const g = c.getContext('2d');
    g.fillStyle = '#F4F5F7';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#0B1220';
    g.font = '600 44px system-ui';
    g.fillText('Gastos', 40, 130);
    g.fillStyle = BLUE;
    g.beginPath();
    g.roundRect(40, 170, 460, 200, 32);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '400 28px system-ui';
    g.fillText('Total del mes', 72, 230);
    g.font = '700 64px system-ui';
    g.fillText('$ 30.770', 72, 320);
    EXPENSES.forEach(([name, amount], i) => {
      const y = 410 + i * 130;
      g.fillStyle = '#fff';
      g.beginPath();
      g.roundRect(40, y, 460, 110, 24);
      g.fill();
      g.fillStyle = '#0B1220';
      g.font = '500 30px system-ui';
      g.fillText(name, 72, y + 66);
      g.textAlign = 'right';
      g.fillText(amount, 468, y + 66);
      g.textAlign = 'left';
    });
    g.fillStyle = BLUE;
    g.beginPath();
    g.arc(430, 1060, 50, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '300 70px system-ui';
    g.fillText('+', 409, 1084);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

// Capas que se separan detrás del teléfono en la diapositiva React vs React Native.
const LAYERS = [
  { label: 'Tu código React', color: BLUE },
  { label: 'react-dom  |  react-native', color: '#5B8CFF' },
  { label: 'DOM del navegador  |  vistas nativas', color: '#B9CCFF' },
];

export default function Phone({ progress }) {
  const group = useRef();
  const layers = useRef([]);
  const screen = useScreenTexture();

  useFrame((state, dt) => {
    const t = progress.current;
    const p = poseAt(PHONE_POSES, t);
    const g = group.current;
    const float = Math.sin(state.clock.elapsedTime * 1.2) * 0.06;
    g.position.x = THREE.MathUtils.damp(g.position.x, p.x, 6, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, p.y + float, 6, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, p.z, 6, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, p.rx, 6, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, p.ry, 6, dt);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, p.s, 6, dt));

    const explode = weightAt(t, 2);
    layers.current.forEach((m, i) => {
      if (!m) return;
      m.position.z = -0.1 - explode * (i + 1) * 0.55;
      m.visible = explode > 0.02;
      m.children.forEach((c) => c.material && (c.material.opacity = explode * 0.9));
    });
  });

  return (
    <group ref={group}>
      <RoundedBox args={[1.5, 3.1, 0.16]} radius={0.18} smoothness={6}>
        <meshStandardMaterial color="#1B1F2A" metalness={0.6} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.081]}>
        <planeGeometry args={[1.38, 2.98]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      {LAYERS.map((l, i) => (
        <group key={l.label} ref={(el) => (layers.current[i] = el)}>
          <mesh>
            <planeGeometry args={[1.38, 2.98]} />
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

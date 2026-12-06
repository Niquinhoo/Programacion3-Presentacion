import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { weightAt } from './poses.js';
import IPhoneModel, { FINISHES } from './IPhoneModel.jsx';

/** Segundo teléfono 3D con la captura real de la app Expo / React Native (STP1). */
export default function TwinNativePhone({ progress, index }) {
  const group = useRef();
  const badge = useRef();
  const nativeScreen = useTexture('/scenes/stp1-expo-real.png');
  useMemo(() => {
    nativeScreen.colorSpace = THREE.SRGBColorSpace;
    nativeScreen.anisotropy = 8;
  }, [nativeScreen]);
  const reducedMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useFrame((state, dt) => {
    const w = weightAt(progress.current, index);
    const g = group.current;
    g.visible = w > 0.01;
    if (!g.visible) return;

    const float = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.2 + 1.4) * 0.05;
    const { x: px, y: py } = state.pointer;
    const damp = (from, to) => THREE.MathUtils.damp(from, to, 6, dt);

    const targetX = 3.75 + (1 - w) * 1.4;
    const targetY = -0.05 + float;
    const targetZ = -(1 - w) * 0.8;
    const targetRx = 0.05 - py * 0.16;
    const targetRy = -0.28 + (1 - w) * 0.5 + px * 0.28;
    const targetScale = (0.65 + w * 0.35) * 0.88;

    g.position.x = damp(g.position.x, targetX);
    g.position.y = damp(g.position.y, targetY);
    g.position.z = damp(g.position.z, targetZ);
    g.rotation.x = damp(g.rotation.x, targetRx);
    g.rotation.y = damp(g.rotation.y, targetRy);
    g.rotation.z = damp(g.rotation.z, -0.02);
    g.scale.setScalar(damp(g.scale.x, targetScale));

    const b = badge.current;
    if (b) {
      b.rotation.y = -g.rotation.y;
      b.rotation.x = -g.rotation.x;
      b.children.forEach((c) => {
        if (c.material) c.material.opacity = w;
      });
    }
  });

  return (
    <group ref={group} position={[5.15, -0.05, -0.8]} visible={false}>
      <IPhoneModel screen={nativeScreen} finish={FINISHES.graphite} />
      <group ref={badge} position={[0, 1.88, 0.08]}>
        <Text
          font="/fonts/PlusJakartaSans_700Bold.ttf"
          position={[0, 0.14, 0]}
          fontSize={0.16}
          color="#0B1220"
          anchorX="center"
          material-transparent
        >
          REACT NATIVE
        </Text>
        <Text
          font="/fonts/PlusJakartaSans_500Medium.ttf"
          position={[0, -0.06, 0]}
          fontSize={0.11}
          color="#5B6475"
          anchorX="center"
          material-transparent
        >
          App Expo · STP1 real
        </Text>
      </group>
    </group>
  );
}

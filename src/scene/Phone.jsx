import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHONE_POSES, poseAt, weightAt } from './poses.js';
import { isVibratingAt, patternDuration } from './vibration.js';
import { scanStateAt } from './cameraScan.js';
import { clampStep } from '../stepper.js';
import IPhoneModel, { FINISHES } from './IPhoneModel.jsx';
import HandGrip from './HandGrip.jsx';
import { drawFallbackScreen, useCanvasTexture } from './screens.js';

// Grabaciones reales de la PWA: recorrida general, 5 pasos de HyperFrames y cámara guiada real (scan-camara.webm).
const CLIPS = [
  'app-demo',
  'escaner-01',
  'escaner-02',
  'escaner-03',
  'escaner-04',
  'escaner-05',
  'camara-real',
];

function useClips() {
  const clips = useMemo(
    () =>
      CLIPS.map((name) => {
        const video = Object.assign(document.createElement('video'), {
          src: `/clips/${name}.mp4`,
          muted: true,
          loop: true,
          playsInline: true,
          preload: 'auto',
        });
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

export default function Phone({ progress, indices, step, vibrationTrigger }) {
  const group = useRef();
  const badge = useRef();
  const fallbackScreen = useCanvasTexture(drawFallbackScreen);
  const screenMaterial = useRef();
  const clips = useClips();
  const playing = useRef(-1);
  const prevT = useRef(null);
  const scrollVel = useRef(0);
  const reducedMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useFrame((state, dt) => {
    const t = progress.current;
    const p = poseAt(PHONE_POSES, t);
    const g = group.current;
    const elapsedTime = state.clock.elapsedTime;
    const float = reducedMotion ? 0 : Math.sin(elapsedTime * 1.2) * 0.05;
    const { x: px, y: py } = state.pointer;

    const rawVel = prevT.current === null ? 0 : (t - prevT.current) / Math.max(dt, 1 / 120);
    prevT.current = t;
    scrollVel.current = THREE.MathUtils.damp(scrollVel.current, THREE.MathUtils.clamp(rawVel, -4, 4), 10, dt);

    const frac = t - Math.floor(t);
    const arc = Math.sin(Math.PI * frac);
    const transY = reducedMotion ? 0 : arc * 0.14;
    const transZ = reducedMotion ? 0 : -arc * 0.42;
    const transRx = reducedMotion ? 0 : THREE.MathUtils.clamp(scrollVel.current * 0.14, -0.32, 0.32);

    const camWeight = weightAt(t, indices.camera);

    let shakeX = 0;
    let shakeY = 0;
    let shakeZ = 0;
    const trig = vibrationTrigger?.current;
    if (trig && !reducedMotion) {
      const elapsed = performance.now() - trig.startedAt;
      if (elapsed >= 0 && elapsed < patternDuration(trig.pattern)) {
        if (isVibratingAt(trig.pattern, elapsed)) {
          const phase = elapsedTime * 75;
          shakeX = Math.sin(phase) * 0.032;
          shakeY = Math.cos(phase * 1.3) * 0.02;
          shakeZ = Math.sin(phase * 0.9) * 0.028;
        }
      } else {
        vibrationTrigger.current = null;
      }
    }

    // Leve pulso humano de mano al sostener el teléfono en la escena de cámara.
    let handJitterX = 0;
    let handJitterY = 0;
    let handJitterRz = 0;
    if (camWeight > 0.1 && !reducedMotion) {
      const scanState = scanStateAt(elapsedTime);
      const j = scanState.jitter * camWeight;
      handJitterX = Math.sin(elapsedTime * 7.2) * 0.018 * j;
      handJitterY = Math.cos(elapsedTime * 5.8) * 0.014 * j;
      handJitterRz = Math.sin(elapsedTime * 4.5) * 0.012 * j;
    }

    const damp = (from, to) => THREE.MathUtils.damp(from, to, 8, dt);
    g.position.x = damp(g.position.x, p.x) + shakeX + handJitterX;
    g.position.y = damp(g.position.y, p.y + float + transY) + shakeY + handJitterY;
    g.position.z = damp(g.position.z, p.z + transZ);
    g.rotation.x = damp(g.rotation.x, p.rx - py * 0.16 + transRx);
    g.rotation.y = damp(g.rotation.y, p.ry + px * 0.28);
    g.rotation.z = damp(g.rotation.z, p.rz) + shakeZ + handJitterRz;
    g.scale.setScalar(damp(g.scale.x, p.s));

    // Siempre se reproduce video real de la PWA: pasos (1..5), cámara real (6) o recorrida general (0).
    const want =
      Math.abs(t - indices.flow) < 0.5
        ? 1 + clampStep(step.current, 5)
        : Math.abs(t - indices.camera) < 0.5
          ? 6
          : 0;

    if (want !== playing.current) {
      clips[playing.current]?.video.pause();
      clips[want].video.currentTime = 0;
      clips[want].video.play().catch(() => {});
      playing.current = want;
    }

    const m = screenMaterial.current;
    const map = clips[want].video.readyState >= 2 ? clips[want].texture : fallbackScreen;
    if (m.map !== map) {
      m.map = map;
      m.needsUpdate = true;
    }

    const compareW = weightAt(t, indices.reactRn);
    const b = badge.current;
    if (b) {
      b.visible = compareW > 0.02;
      b.rotation.y = -g.rotation.y;
      b.rotation.x = -g.rotation.x;
      b.children.forEach((c) => {
        if (c.material) c.material.opacity = compareW;
      });
    }
  });

  // Arranca de espaldas y abajo: al cargar, gira y sube hasta la pose de la portada.
  return (
    <group ref={group} position={[2.7, -1.5, 0]} rotation={[0, -Math.PI, 0]}>
      <IPhoneModel screen={fallbackScreen} screenMaterial={screenMaterial} finish={FINISHES.blue} />
      <HandGrip progress={progress} index={indices.camera} />
      <group ref={badge} position={[0, 1.88, 0.08]} visible={false}>
        <Text
          font="/fonts/PlusJakartaSans_700Bold.ttf"
          position={[0, 0.14, 0]}
          fontSize={0.16}
          color="#0057FF"
          anchorX="center"
          material-transparent
        >
          REACT · PWA
        </Text>
        <Text
          font="/fonts/PlusJakartaSans_500Medium.ttf"
          position={[0, -0.06, 0]}
          fontSize={0.11}
          color="#5B6475"
          anchorX="center"
          material-transparent
        >
          App PWA real
        </Text>
      </group>
    </group>
  );
}

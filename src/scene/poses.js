// Pose del teléfono por diapositiva: posición, rotación y escala.
export const PHONE_POSES = [
  { x: 2.8, y: -0.1, z: 0, rx: 0.1, ry: -0.5, s: 1 },     // 0 portada
  { x: -3.3, y: 0, z: 0, rx: 0.05, ry: 0.4, s: 1 },       // 1 qué es
  { x: 3.4, y: 0, z: 0, rx: 0.15, ry: -1.05, s: 0.95 },   // 2 React vs React Native
  { x: 1.6, y: 4.6, z: 0, rx: -0.6, ry: 0.7, s: 0.6 },     // 3 red neuronal: sale por arriba y deja la red en su lugar
  { x: 3.6, y: 0, z: 0, rx: 0.05, ry: -0.3, s: 0.9 },     // 4 flujo paso a paso
  { x: 3, y: 0, z: 0.5, rx: 0, ry: -0.4 + Math.PI * 2, s: 1.05 }, // 5 cierre: giro completo
];

const smooth = (t) => t * t * (3 - 2 * t);

// t va de 0 a poses.length - 1; entre dos diapositivas interpola con smoothstep.
export function poseAt(poses, t) {
  const last = poses.length - 1;
  const clamped = Math.min(Math.max(t, 0), last);
  const i = Math.min(Math.floor(clamped), last - 1);
  const k = smooth(clamped - i);
  const a = poses[i];
  const b = poses[i + 1];
  const out = {};
  for (const key in a) out[key] = a[key] + (b[key] - a[key]) * k;
  return out;
}

// Cuánto "pertenece" t a la diapositiva index: 1 encima, 0 a una o más de distancia.
export const weightAt = (t, index) => Math.max(0, 1 - Math.abs(t - index));

// Pose del teléfono por diapositiva: posición, rotación y escala.
// Coreografía: siempre del lado opuesto al texto; cada cambio de lado es un giro completo que muestra el dorso.
const TURN = Math.PI * 2;

export const PHONE_POSES = [
  { x: 2.7, y: -0.05, z: 0, rx: 0.08, ry: -0.45, rz: 0.04, s: 1 },            // 0 portada: tres cuartos de frente
  { x: -2.8, y: 0, z: 0, rx: 0.06, ry: 0.45 - TURN, rz: -0.04, s: 1 },        // 1 qué hace: cruza girando y muestra las cámaras
  { x: 2.3, y: -0.1, z: 0, rx: 0.12, ry: -0.95 - TURN, rz: 0, s: 0.92 },         // 2 React vs RN: de perfil para ver las capas
  { x: 2.6, y: -1.7, z: 0.6, rx: -1.3, ry: -0.15 - TURN, rz: 0, s: 0.65 },  // 3 red neuronal: acostado, la red sale de su pantalla
  { x: 3, y: -0.05, z: 0.6, rx: 0.03, ry: -0.18 - TURN, rz: 0, s: 1.1 },      // 4 paso a paso: de frente y más cerca, se leen los clips
  { x: 2.8, y: 0, z: 0.5, rx: 0.05, ry: -0.35 - 2 * TURN, rz: 0, s: 1.05 },   // 5 cierre: otro giro completo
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

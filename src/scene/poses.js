// Pose del teléfono por diapositiva: posición, rotación y escala.
// Coreografía: siempre del lado opuesto al texto; cada cambio de lado gira el modelo para mostrar el dorso.
const TURN = Math.PI * 2;

export const PHONE_POSES = [
  { x: 2.7, y: -0.05, z: 0, rx: 0.08, ry: -0.42, rz: 0.04, s: 1 },            // 0 portada (copy left)
  { x: -2.8, y: 0, z: 0, rx: 0.06, ry: 0.42 - TURN, rz: -0.04, s: 1 },        // 1 evolucion (copy right)
  { x: -2.9, y: 0.02, z: 0.05, rx: 0.05, ry: 0.36 - TURN, rz: -0.02, s: 0.96 }, // 2 herramientas (copy right)
  { x: -3.75, y: -0.05, z: 0, rx: 0.05, ry: 0.28 - TURN, rz: 0.02, s: 0.88 }, // 3 react-vs-rn (copy center, PWA a la izquierda)
  { x: -2.75, y: -0.02, z: 0.15, rx: 0.05, ry: 0.36 - 2 * TURN, rz: -0.03, s: 1.02 }, // 4 por-que-pwa (copy right)
  { x: 2.75, y: -0.03, z: 0.3, rx: 0.05, ry: -0.36 - 3 * TURN, rz: 0.03, s: 1.0 },  // 5 cuando-expo (copy left)
  { x: 1.95, y: -0.18, z: 0.95, rx: 0.12, ry: -0.32 - 3 * TURN, rz: 0.04, s: 0.94 }, // 6 camara-permisos (POV supermercado con mano y ticket)
  { x: 2.6, y: -1.7, z: 0.6, rx: -1.3, ry: -0.15 - 3 * TURN, rz: 0, s: 0.65 },       // 7 red-neuronal (copy left, acostado)
  { x: 3.0, y: -0.05, z: 0.6, rx: 0.03, ry: -0.18 - 3 * TURN, rz: 0, s: 1.1 },        // 8 flujo (copy left, primer plano clips)
  { x: 0.2, y: -1.25, z: 1.6, rx: 0.1, ry: -0.6 - 3 * TURN, rz: 0.03, s: 0.42 },     // 9 peticiones (origen del diagrama isométrico)
  { x: -2.8, y: 0, z: 0.1, rx: 0.06, ry: 0.40 - 4 * TURN, rz: -0.04, s: 0.98 },       // 10 baas (copy right)
  { x: 2.8, y: -0.02, z: 0.3, rx: 0.05, ry: -0.32 - 5 * TURN, rz: 0.03, s: 1.0 },     // 11 por-que-cloudinary (copy left)
  { x: 2.95, y: -0.04, z: 0.4, rx: 0.05, ry: -0.24 - 5 * TURN, rz: 0.02, s: 0.98 },   // 12 llamadas-api (copy left, código)
  { x: 0.4, y: -4.7, z: -0.6, rx: 0.5, ry: -0.6 - 5 * TURN, rz: 0.1, s: 0.6 },        // 13 aliados (se esconde abajo: escena de logos)
  { x: 0, y: -4.9, z: -0.8, rx: 0.5, ry: -0.6 - 5 * TURN, rz: 0.1, s: 0.6 },          // 14 escalar (escondido: logos a los dos lados)
  { x: 2.85, y: -0.02, z: 0.45, rx: 0.04, ry: -0.22 - 6 * TURN, rz: 0, s: 1.06 },     // 15 vibracion (sube girando)
  { x: 2.8, y: 0, z: 0.5, rx: 0.05, ry: -0.35 - 7 * TURN, rz: 0.02, s: 1.05 },        // 16 cierre (copy left, giro final)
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

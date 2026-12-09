import { poseAt } from './scene/poses.js';

// Coreografía de los hilos por diapositiva, en paralelo a PHONE_POSES.
// Las diapositivas despejadas abren el haz acompañando el lado libre; las densas lo cierran y atenúan.
export const THREAD_POSES = [
  { spread: 0.04, taper: 0.08, angle: 38, pinch: 0.38, position: 0.50, opacity: 0.34 },   // 0 portada
  { spread: 0.105, taper: 0.32, angle: -34, pinch: 0.64, position: 0.50, opacity: 0.34 }, // 1 evolucion
  { spread: 0.032, taper: 0.06, angle: 0, pinch: 0.50, position: 0.50, opacity: 0.16 },   // 2 react-vs-rn
  { spread: 0.13, taper: 0.40, angle: -40, pinch: 0.65, position: 0.52, opacity: 0.35 },  // 3 por-que-pwa
  { spread: 0.028, taper: 0.05, angle: 26, pinch: 0.32, position: 0.46, opacity: 0.14 },  // 4 camara-permisos
  { spread: 0.038, taper: 0.08, angle: 18, pinch: 0.36, position: 0.44, opacity: 0.18 },  // 5 red-neuronal
  { spread: 0.115, taper: 0.35, angle: 36, pinch: 0.35, position: 0.50, opacity: 0.32 },  // 6 flujo
  { spread: 0.026, taper: 0.05, angle: 12, pinch: 0.30, position: 0.45, opacity: 0.13 },  // 7 peticiones
  { spread: 0.14, taper: 0.44, angle: -38, pinch: 0.66, position: 0.50, opacity: 0.35 },  // 8 arquitectura
  { spread: 0.15, taper: 0.46, angle: 42, pinch: 0.36, position: 0.50, opacity: 0.36 },   // 9 vibracion
  { spread: 0.042, taper: 0.09, angle: 32, pinch: 0.40, position: 0.50, opacity: 0.30 },  // 10 cierre
];

export function threadShapeAt(t) {
  return poseAt(THREAD_POSES, t);
}

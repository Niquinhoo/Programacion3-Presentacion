import { weightAt } from './poses.js';

// Pose de cada ícono en [aliados, escalar]: Firebase y Cloudinary siempre a la izquierda, AWS y Cloudflare a la derecha.
export const LOGO_POSES = {
  firebase: [
    { x: -3.3, y: 0.95, z: 0, ry: 0.35, s: 1.1 },
    { x: -4.4, y: 1.05, z: 0, ry: 0.3, s: 0.85 },
  ],
  cloudinary: [
    { x: -1.55, y: -1.05, z: 0.3, ry: 0.15, s: 1.1 },
    { x: -4.4, y: -1.0, z: 0, ry: 0.3, s: 0.85 },
  ],
  aws: [
    { x: 4.4, y: 1.05, z: 0, ry: -0.3, s: 0.85 },
    { x: 4.4, y: 1.05, z: 0, ry: -0.3, s: 0.85 },
  ],
  cloudflare: [
    { x: 4.4, y: -1.0, z: 0, ry: -0.3, s: 0.85 },
    { x: 4.4, y: -1.0, z: 0, ry: -0.3, s: 0.85 },
  ],
};

// BaaS de hoy: presente de «aliados» a «escalar». Infraestructura propia: solo en «escalar».
export function logoWeight(id, t, [allies, scale]) {
  if (id === 'aws' || id === 'cloudflare') return weightAt(t, scale);
  if (t >= allies && t <= scale) return 1;
  return weightAt(t, t < allies ? allies : scale);
}

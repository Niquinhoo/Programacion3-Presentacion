// Recorrido real de las peticiones de la PWA (Programacion3/pwa), dibujado en el diagrama isométrico.
// Posiciones en el plano local del diagrama: x a la derecha, z hacia el público.

export const ZONES = [
  { id: 'phone', label: 'TELÉFONO', x: -2.2, z: 0.45, w: 2.0, d: 3.5 },
  { id: 'edge', label: 'BORDE · CLOUDFLARE', x: 0.4, z: -0.4, w: 1.6, d: 3.5 },
  { id: 'cloud', label: 'NUBE', x: 2.55, z: 0.35, w: 1.7, d: 3.5 },
];

export const NODES = {
  pwa: { label: 'PWA · React', sub: 'navegador', x: -2.7, z: 1.5 },
  ocr: { label: 'Tesseract.js', sub: 'LSTM local', x: -2.2, z: -0.8 },
  idb: { label: 'IndexedDB', sub: 'caché + cola', x: -1.5, z: 1.3 },
  worker: { label: 'Worker', sub: 'Cloudflare', x: 0.4, z: 0.55 },
  ai: { label: 'Workers AI', sub: 'clairic-flash', x: 0.4, z: -1.35 },
  fire: { label: 'Firebase', sub: 'Auth + Firestore', x: 2.55, z: 1.2 },
  cdn: { label: 'Cloudinary', sub: 'CDN WebP', x: 2.55, z: -0.6 },
};

// reply: el paquete vuelve (respuesta), se pinta en celeste.
export const FLOWS = [
  {
    id: 'detectar',
    hops: [
      { from: 'pwa', to: 'ocr', label: 'WebP 1200 px · sin red' },
      { from: 'ocr', to: 'pwa', label: 'confianza 67 < 80', reply: true },
      { from: 'pwa', to: 'worker', label: 'POST /api/receipts/read' },
      { from: 'worker', to: 'fire', label: 'token RS256 + cuota 10/min' },
      { from: 'worker', to: 'ai', label: 'visión · corte 10 s' },
      { from: 'ai', to: 'worker', label: '1.725 tokens', reply: true },
      { from: 'worker', to: 'pwa', label: '200 JSON · 1,8 s', reply: true },
    ],
  },
  {
    id: 'guardar',
    hops: [
      { from: 'pwa', to: 'cdn', label: 'upload unsigned · WebP 18 KB' },
      { from: 'cdn', to: 'pwa', label: 'secure_url', reply: true },
      { from: 'pwa', to: 'idb', label: 'setDoc · id local' },
      { from: 'idb', to: 'fire', label: 'sincroniza documento' },
      { from: 'fire', to: 'pwa', label: 'onSnapshot', reply: true },
    ],
  },
  {
    id: 'offline',
    hops: [
      { from: 'pwa', to: 'idb', label: 'setDoc + Blob en cola' },
      { from: 'idb', to: 'cdn', label: 'evento online → upload' },
      { from: 'cdn', to: 'idb', label: 'secure_url', reply: true },
      { from: 'idb', to: 'fire', label: 'updateDoc receiptUrl' },
      { from: 'fire', to: 'pwa', label: 'onSnapshot', reply: true },
    ],
  },
  {
    id: 'borrar',
    hops: [
      { from: 'pwa', to: 'fire', label: 'deleteDoc' },
      { from: 'pwa', to: 'worker', label: 'POST /api/receipts/delete' },
      { from: 'worker', to: 'fire', label: '¿URL en uso? limit 1' },
      { from: 'worker', to: 'cdn', label: 'destroy · firma SHA-1' },
      { from: 'worker', to: 'pwa', label: '200 · 409 si sigue en uso', reply: true },
    ],
  },
];

export const HOP_SEC = 1.5;
export const REST_SEC = 1.2;

// Qué salto se ve en el segundo `elapsed` de un recorrido en bucle: index -1 = pausa al final.
export function hopAt(count, elapsed) {
  const cycle = count * HOP_SEC + REST_SEC;
  const t = ((elapsed % cycle) + cycle) % cycle;
  const index = Math.floor(t / HOP_SEC);
  if (index >= count) return { index: -1, k: 0 };
  return { index, k: (t - index * HOP_SEC) / HOP_SEC };
}

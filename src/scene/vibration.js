// Patrones reales de ExpenseTracker (F:\Escritorio\Programacion3\DISPOSITIVOS.md y pwa/src/services/vibration.js).
export const VIBRATION_PATTERNS = {
  guardado: {
    id: 'guardado',
    label: 'Guardado',
    pattern: [100],
    desc: 'Confirmación al guardar gasto',
  },
  eliminado: {
    id: 'eliminado',
    label: 'Eliminado',
    pattern: [80, 80, 80],
    desc: 'Doble pulso al borrar gasto',
  },
  encuadre: {
    id: 'encuadre',
    label: 'Encuadre listo',
    pattern: [12, 30, 12],
    desc: 'Ticket nítido y quieto en cámara',
  },
  error: {
    id: 'error',
    label: 'Error',
    pattern: [60, 40, 60, 40, 60],
    desc: 'Validación o fallo de subida',
  },
  latido: {
    id: 'latido',
    label: 'Latido (Lab)',
    pattern: [40, 100, 40, 400, 40, 100, 40],
    desc: 'Patrón del laboratorio en Ajustes',
  },
};

export const VIBRATION_LIST = Object.values(VIBRATION_PATTERNS);

/** Duración total en milisegundos de un patrón [on, off, on, ...]. */
export function patternDuration(pattern) {
  if (!Array.isArray(pattern) || pattern.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < pattern.length; i += 1) {
    total += Math.max(0, Number(pattern[i]) || 0);
  }
  return total;
}

/** Indica si el motor está activo en el instante `elapsedMs` dentro del patrón. */
export function isVibratingAt(pattern, elapsedMs) {
  if (!Array.isArray(pattern) || pattern.length === 0 || elapsedMs < 0) return false;
  let cursor = 0;
  for (let i = 0; i < pattern.length; i += 1) {
    const seg = Math.max(0, Number(pattern[i]) || 0);
    if (elapsedMs < cursor + seg) return i % 2 === 0;
    cursor += seg;
  }
  return false;
}

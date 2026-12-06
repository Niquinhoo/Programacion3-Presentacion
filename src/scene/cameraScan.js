// Máquina de estados determinista para la animación en vivo de la cámara guiada.
// Refleja los umbrales reales de ExpenseTracker (imageQuality.js / paso-1.html):
// brillo >= 75, reflejo <= 12 %, laplaciano >= 150, movimiento <= 14, encuadre estable 0,9 s.
export const SCAN_LOOP_SEC = 6.0;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * clamp01(k);

/** Calcula fase, pulso de disparo, flash, vibración de pulso de mano y métricas cada frame. */
export function scanStateAt(elapsedSec) {
  const raw = Number(elapsedSec) || 0;
  const t = ((raw % SCAN_LOOP_SEC) + SCAN_LOOP_SEC) % SCAN_LOOP_SEC;

  if (t < 1.8) {
    const k = t / 1.8;
    return {
      phase: 'aiming',
      t,
      holdProgress: 0,
      flash: 0,
      jitter: lerp(1.0, 0.35, k),
      scanLineY: (t * 0.65) % 1,
      metrics: {
        light: 82,
        glare: 5,
        sharpness: Math.round(lerp(105, 148, k)),
        motion: Math.round(lerp(24, 15, k)),
      },
    };
  }

  if (t < 3.0) {
    const holdProgress = clamp01((t - 1.8) / 0.9);
    return {
      phase: 'locking',
      t,
      holdProgress,
      flash: 0,
      jitter: 0.08,
      scanLineY: (t * 0.72) % 1,
      metrics: {
        light: 84,
        glare: 4,
        sharpness: 186,
        motion: 6,
      },
    };
  }

  if (t < 4.4) {
    const dt = t - 3.0;
    const flash = Math.exp(-dt * 7.5);
    return {
      phase: 'captured',
      t,
      holdProgress: 1,
      flash: flash < 0.01 ? 0 : flash,
      jitter: 0.05,
      scanLineY: 1,
      metrics: {
        light: 84,
        glare: 4,
        sharpness: 192,
        motion: 4,
      },
    };
  }

  const k = (t - 4.4) / (SCAN_LOOP_SEC - 4.4);
  return {
    phase: 'reset',
    t,
    holdProgress: 0,
    flash: 0,
    jitter: lerp(0.15, 0.55, k),
    scanLineY: 0,
    metrics: {
      light: 81,
      glare: 6,
      sharpness: 142,
      motion: 16,
    },
  };
}

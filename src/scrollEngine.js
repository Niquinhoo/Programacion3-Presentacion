/**
 * Resorte críticamente amortiguado analítico: avanza `current` hacia `target`
 * sin sobrepaso y permite redirigir `target` en movimiento sin saltos.
 */
export function smoothDamp(current, target, velocity, smoothTime, dt) {
  const safeDt = Math.max(0, dt);
  if (safeDt === 0) return { value: current, velocity };

  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * safeDt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);

  const change = current - target;
  const temp = (velocity + omega * change) * safeDt;
  let nextVelocity = (velocity - omega * temp) * exp;
  let nextValue = target + (change + temp) * exp;

  // Evita cruzar el objetivo por error numérico.
  if (target !== current && (target - current > 0) === (nextValue > target)) {
    nextValue = target;
    nextVelocity = 0;
  }

  return { value: nextValue, velocity: nextVelocity };
}

/**
 * Compuerta para rueda/trackpad: dispara al mínimo toque y absorbe la inercia
 * posterior de un mismo gesto para avanzar de a una diapositiva (o paso) por vez.
 */
export function createWheelGate({ threshold = 4, cooldownMs = 420, tailGapMs = 70 } = {}) {
  let lockedUntil = -Infinity;
  let lastDir = 0;
  let lastEventAt = -Infinity;
  let prevAbs = 0;

  return function consume(deltaY, now) {
    const abs = Math.abs(deltaY);
    if (abs < threshold) return 0;

    const dir = deltaY > 0 ? 1 : -1;
    const gap = now - lastEventAt;

    if (now < lockedUntil) {
      if (dir !== lastDir && abs >= 8) {
        lockedUntil = now + cooldownMs;
        lastDir = dir;
        lastEventAt = now;
        prevAbs = abs;
        return dir;
      }
      lastEventAt = now;
      prevAbs = abs;
      return 0;
    }

    if (dir === lastDir && gap < tailGapMs && abs <= prevAbs + 2) {
      lastEventAt = now;
      prevAbs = abs;
      return 0;
    }

    lockedUntil = now + cooldownMs;
    lastDir = dir;
    lastEventAt = now;
    prevAbs = abs;
    return dir;
  };
}

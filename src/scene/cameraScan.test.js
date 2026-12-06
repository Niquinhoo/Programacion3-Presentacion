import test from 'node:test';
import assert from 'node:assert/strict';
import { SCAN_LOOP_SEC, scanStateAt } from './cameraScan.js';

test('scanStateAt recorre las 4 fases del ciclo de escaneo', () => {
  assert.equal(scanStateAt(0.2).phase, 'aiming');
  assert.equal(scanStateAt(2.1).phase, 'locking');
  assert.equal(scanStateAt(3.1).phase, 'captured');
  assert.equal(scanStateAt(5.2).phase, 'reset');
  assert.equal(scanStateAt(0.2 + SCAN_LOOP_SEC).phase, 'aiming');
});

test('holdProgress sube de 0 a 1 en los 0,9 s de estabilidad y dispara flash', () => {
  const startLock = scanStateAt(1.8);
  const midLock = scanStateAt(2.25);
  const endLock = scanStateAt(2.75);
  assert.equal(startLock.holdProgress, 0);
  assert.ok(midLock.holdProgress > 0.45 && midLock.holdProgress < 0.55);
  assert.equal(endLock.holdProgress, 1);

  const shot = scanStateAt(3.01);
  assert.ok(shot.flash > 0.7);
  assert.ok(endLock.jitter < startLock.jitter || endLock.jitter < scanStateAt(0.2).jitter);
});

test('métricas cruzan los umbrales reales al pasar de aiming a locking', () => {
  const aiming = scanStateAt(0.5);
  const locking = scanStateAt(2.2);
  assert.ok(aiming.metrics.sharpness < 150);
  assert.ok(aiming.metrics.motion > 14);
  assert.ok(locking.metrics.light >= 75);
  assert.ok(locking.metrics.glare <= 12);
  assert.ok(locking.metrics.sharpness >= 150);
  assert.ok(locking.metrics.motion <= 14);
});

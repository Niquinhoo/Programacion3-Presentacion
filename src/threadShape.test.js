import test from 'node:test';
import assert from 'node:assert/strict';
import { THREAD_POSES, threadShapeAt } from './threadShape.js';

test('THREAD_POSES cubre las 17 diapositivas', () => {
  assert.equal(THREAD_POSES.length, 17);
});

function assertClosePose(actual, expected) {
  for (const key of Object.keys(expected)) {
    assert.ok(
      Math.abs(actual[key] - expected[key]) < 1e-12,
      `${key}: esperado ${expected[key]}, recibido ${actual[key]}`
    );
  }
}

test('threadShapeAt devuelve la pose exacta, interpola y recorta fuera de rango', () => {
  for (let i = 0; i < THREAD_POSES.length; i++) {
    assertClosePose(threadShapeAt(i), THREAD_POSES[i]);
  }
  const mid = threadShapeAt(0.5);
  assert.ok(mid.spread > THREAD_POSES[0].spread && mid.spread < THREAD_POSES[1].spread);
  assert.ok(mid.angle < THREAD_POSES[0].angle && mid.angle > THREAD_POSES[1].angle);

  const midOpen = threadShapeAt(1.5);
  assert.ok(midOpen.spread < THREAD_POSES[1].spread && midOpen.spread > THREAD_POSES[2].spread);

  assertClosePose(threadShapeAt(-1), THREAD_POSES[0]);
  assertClosePose(threadShapeAt(99), THREAD_POSES[THREAD_POSES.length - 1]);
});

test('las diapositivas densas permanecen cerradas y tenues frente a las abiertas', () => {
  const denseIndices = [2, 3, 6, 7, 9, 12, 14];
  const openIndices = [1, 4, 5, 8, 10, 11, 13, 15];

  for (const i of denseIndices) {
    const pose = threadShapeAt(i);
    assert.ok(pose.spread <= 0.045, `diapositiva ${i} spread=${pose.spread}`);
    assert.ok(pose.taper <= 0.1, `diapositiva ${i} taper=${pose.taper}`);
    assert.ok(pose.opacity <= 0.20, `diapositiva ${i} opacity=${pose.opacity}`);
  }

  for (const i of openIndices) {
    const pose = threadShapeAt(i);
    assert.ok(pose.spread >= 0.10, `diapositiva ${i} spread=${pose.spread}`);
    assert.ok(pose.opacity >= 0.30, `diapositiva ${i} opacity=${pose.opacity}`);
  }
});

test('la orientación acompaña el lado libre del layout en cada diapositiva', () => {
  // Texto a la derecha → teléfono y haz abierto hacia la izquierda (angle < 0, pinch > 0.5).
  for (const i of [1, 2, 4, 10, 13]) {
    const pose = threadShapeAt(i);
    assert.ok(pose.angle < 0, `diapositiva ${i} angle=${pose.angle}`);
    assert.ok(pose.pinch > 0.5, `diapositiva ${i} pinch=${pose.pinch}`);
  }

  // Texto a la izquierda → teléfono y haz abierto hacia la derecha (angle > 0, pinch < 0.5).
  for (const i of [5, 8, 11, 15]) {
    const pose = threadShapeAt(i);
    assert.ok(pose.angle > 0, `diapositiva ${i} angle=${pose.angle}`);
    assert.ok(pose.pinch < 0.5, `diapositiva ${i} pinch=${pose.pinch}`);
  }

  // React vs RN centrada → haz horizontal centrado.
  const compare = threadShapeAt(3);
  assert.equal(compare.angle, 0);
  assert.equal(compare.pinch, 0.5);
});

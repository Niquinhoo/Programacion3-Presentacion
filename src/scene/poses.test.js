import test from 'node:test';
import assert from 'node:assert/strict';
import { PHONE_POSES, poseAt, weightAt } from './poses.js';

const poses = [{ x: 0 }, { x: 10 }, { x: 20 }];

test('PHONE_POSES cubre las 14 diapositivas', () => {
  assert.equal(PHONE_POSES.length, 14);
});

test('poseAt devuelve la pose exacta sobre cada diapositiva', () => {
  assert.equal(poseAt(poses, 0).x, 0);
  assert.equal(poseAt(poses, 1).x, 10);
  assert.equal(poseAt(poses, 2).x, 20);
});

test('poseAt interpola en el medio y recorta fuera de rango', () => {
  assert.equal(poseAt(poses, 0.5).x, 5);
  assert.equal(poseAt(poses, -3).x, 0);
  assert.equal(poseAt(poses, 9).x, 20);
});

test('weightAt cae a 0 a una diapositiva de distancia', () => {
  assert.equal(weightAt(3, 3), 1);
  assert.equal(weightAt(3.5, 3), 0.5);
  assert.equal(weightAt(5, 3), 0);
});

test('cada cruce de lado produce un giro completo mostrando el dorso', () => {
  for (let i = 0; i < PHONE_POSES.length - 1; i++) {
    const a = PHONE_POSES[i];
    const b = PHONE_POSES[i + 1];
    if (Math.abs(a.x) > 1 && Math.abs(b.x) > 1 && Math.sign(a.x) !== Math.sign(b.x)) {
      assert.ok(
        Math.abs(b.ry - a.ry) >= Math.PI * 1.5,
        `cruce ${i} -> ${i + 1}: giro insuficiente (${a.ry} -> ${b.ry})`,
      );
    }
  }
});

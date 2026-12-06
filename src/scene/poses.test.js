import test from 'node:test';
import assert from 'node:assert/strict';
import { PHONE_POSES, poseAt, weightAt } from './poses.js';

const poses = [{ x: 0 }, { x: 10 }, { x: 20 }];

test('PHONE_POSES cubre las 10 diapositivas', () => {
  assert.equal(PHONE_POSES.length, 10);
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

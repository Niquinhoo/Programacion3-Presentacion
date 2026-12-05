import test from 'node:test';
import assert from 'node:assert/strict';
import { stepKey } from './stepper.js';

test('stepKey recorre los pasos antes de mover el carril', () => {
  assert.deepEqual(stepKey(0, 1, 5), { step: 1, move: 0 });
  assert.deepEqual(stepKey(3, -1, 5), { step: 2, move: 0 });
});

test('stepKey mueve el carril al pasar el primero o el último', () => {
  assert.deepEqual(stepKey(4, 1, 5), { step: 4, move: 1 });
  assert.deepEqual(stepKey(0, -1, 5), { step: 0, move: -1 });
});

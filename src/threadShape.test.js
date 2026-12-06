import test from 'node:test';
import assert from 'node:assert/strict';
import { threadShape } from './threadShape.js';

test('las diapositivas impares cierran el haz', () => {
  assert.deepEqual(threadShape(0), threadShape(2));
  assert.deepEqual(threadShape(2), threadShape(8));
});

test('una diapositiva silenciosa queda cerrada aunque sea par', () => {
  assert.deepEqual(threadShape(7, true), threadShape(0));
});

test('cada diapositiva par abre un escalón más que la par anterior', () => {
  const opens = [1, 3, 5, 7, 9].map((i) => threadShape(i));
  for (let i = 1; i < opens.length; i++) {
    assert.ok(opens[i].spread > opens[i - 1].spread);
    assert.ok(opens[i].taper > opens[i - 1].taper);
  }
  assert.ok(opens[0].spread > threadShape(0).spread);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { VIBRATION_PATTERNS, patternDuration, isVibratingAt } from './vibration.js';

test('patternDuration suma los intervalos del patrón', () => {
  assert.equal(patternDuration([]), 0);
  assert.equal(patternDuration([100]), 100);
  assert.equal(patternDuration(VIBRATION_PATTERNS.eliminado.pattern), 240);
  assert.equal(patternDuration(VIBRATION_PATTERNS.latido.pattern), 760);
});

test('isVibratingAt distingue pulsos pares y pausas impares', () => {
  const pat = [80, 80, 80];
  assert.equal(isVibratingAt([], 10), false);
  assert.equal(isVibratingAt(pat, -1), false);
  assert.equal(isVibratingAt(pat, 0), true);
  assert.equal(isVibratingAt(pat, 79), true);
  assert.equal(isVibratingAt(pat, 80), false);
  assert.equal(isVibratingAt(pat, 159), false);
  assert.equal(isVibratingAt(pat, 160), true);
  assert.equal(isVibratingAt(pat, 239), true);
  assert.equal(isVibratingAt(pat, 240), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { SLIDE_IDS, SPEECH } from './speech.js';

test('SPEECH cubre las 17 diapositivas con texto, teoría y duración', () => {
  assert.equal(SLIDE_IDS.length, 17);
  for (const id of SLIDE_IDS) {
    const entry = SPEECH[id];
    assert.ok(entry, `Falta guion para ${id}`);
    assert.ok(typeof entry.title === 'string' && entry.title.length > 0);
    assert.ok(typeof entry.speech === 'string' && entry.speech.length > 40);
    assert.ok(typeof entry.cue === 'string' && entry.cue.length > 0);
    assert.ok(Array.isArray(entry.theory) && entry.theory.length > 0);
    assert.ok(typeof entry.durationSec === 'number' && entry.durationSec > 0);
  }
});

test('La diapositiva peticiones tiene un guion por flujo', () => {
  const steps = SPEECH.peticiones.stepSpeeches;
  assert.equal(steps.length, 4);
  for (const s of steps) assert.ok(s.label && s.speech && s.cue && s.durationSec > 0);
});

test('La diapositiva flujo incluye los 5 guiones paso a paso', () => {
  const steps = SPEECH.flujo.stepSpeeches;
  assert.equal(steps.length, 5);
  for (const s of steps) {
    assert.ok(s.label && s.speech && s.cue && s.durationSec > 0);
  }
});

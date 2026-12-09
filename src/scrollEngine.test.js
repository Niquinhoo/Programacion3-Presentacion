import test from 'node:test';
import assert from 'node:assert/strict';
import { createWheelGate, smoothDamp } from './scrollEngine.js';

test('smoothDamp converge monótonamente sin sobrepaso y redirige con suavidad', () => {
  let value = 0;
  let velocity = 0;
  const dt = 1 / 60;

  // Avanza hacia 1 durante 20 frames.
  for (let i = 0; i < 20; i++) {
    const prev = value;
    ({ value, velocity } = smoothDamp(value, 1, velocity, 0.24, dt));
    assert.ok(value >= prev, `retroceso en frame ${i}: ${prev} -> ${value}`);
    assert.ok(value <= 1, `sobrepaso en frame ${i}: ${value}`);
  }
  assert.ok(value > 0.2 && value < 1);

  // Redirige hacia 0 en medio del viaje sin saltos bruscos.
  const midValue = value;
  const firstReverse = smoothDamp(value, 0, velocity, 0.24, dt);
  assert.ok(Math.abs(firstReverse.value - midValue) < 0.2);

  value = firstReverse.value;
  velocity = firstReverse.velocity;
  for (let i = 0; i < 120; i++) {
    ({ value, velocity } = smoothDamp(value, 0, velocity, 0.24, dt));
    assert.ok(value >= 0, `sobrepaso negativo en frame ${i}: ${value}`);
  }
  assert.ok(value < 0.001);
});

test('createWheelGate dispara al mínimo toque, bloquea ráfagas y absorbe inercia', () => {
  const consume = createWheelGate({ threshold: 4, cooldownMs: 520, tailGapMs: 70 });

  // Ruido sub-umbral ignorado.
  assert.equal(consume(2, 100), 0);

  // Mínimo toque dispara inmediatamente.
  assert.equal(consume(5, 110), 1);

  // Ráfaga dentro del cooldown bloqueada.
  assert.equal(consume(60, 150), 0);
  assert.equal(consume(30, 590), 0);

  // Cola de inercia decreciente justo después del cooldown absorbida.
  assert.equal(consume(18, 635), 0);
  assert.equal(consume(10, 675), 0);

  // Nuevo toque tras una pausa dispara de nuevo.
  assert.equal(consume(6, 780), 1);

  // Inversión intencional de dirección dentro del cooldown dispara de inmediato.
  assert.equal(consume(-12, 850), -1);
});

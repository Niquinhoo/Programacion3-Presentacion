import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOWS, HOP_SEC, NODES, REST_SEC, hopAt } from './requestFlows.js';

test('cada salto conecta nodos que existen', () => {
  for (const flow of FLOWS) {
    for (const hop of flow.hops) {
      assert.ok(NODES[hop.from], `${flow.id}: falta ${hop.from}`);
      assert.ok(NODES[hop.to], `${flow.id}: falta ${hop.to}`);
      assert.notEqual(hop.from, hop.to);
    }
  }
});

test('hopAt recorre los saltos, pausa y vuelve a empezar', () => {
  assert.deepEqual(hopAt(3, 0), { index: 0, k: 0 });
  assert.equal(hopAt(3, HOP_SEC * 1.5).index, 1);
  assert.equal(hopAt(3, HOP_SEC * 1.5).k, 0.5);
  assert.equal(hopAt(3, HOP_SEC * 3 + REST_SEC / 2).index, -1);
  assert.equal(hopAt(3, HOP_SEC * 3 + REST_SEC).index, 0);
});

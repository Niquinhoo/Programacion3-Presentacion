import test from 'node:test';
import assert from 'node:assert/strict';
import { LOGO_POSES, logoWeight } from './cloudLogos.js';

const range = [13, 14];

test('Firebase y Cloudinary quedan a la izquierda; AWS y Cloudflare a la derecha', () => {
  for (const id of ['firebase', 'cloudinary']) for (const p of LOGO_POSES[id]) assert.ok(p.x < 0, id);
  for (const id of ['aws', 'cloudflare']) for (const p of LOGO_POSES[id]) assert.ok(p.x > 0, id);
});

test('el BaaS se ve en aliados y escalar; la infraestructura propia solo en escalar', () => {
  assert.equal(logoWeight('firebase', 13, range), 1);
  assert.equal(logoWeight('cloudinary', 13.5, range), 1);
  assert.equal(logoWeight('firebase', 12, range), 0);
  assert.equal(logoWeight('firebase', 15, range), 0);
  assert.equal(logoWeight('aws', 13, range), 0);
  assert.equal(logoWeight('cloudflare', 14, range), 1);
});

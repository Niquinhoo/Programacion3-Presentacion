import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const TEX_W = 603;
const TEX_H = 1311;
const BLUE = '#0057FF';
const INK = '#0B1220';

const FALLBACK_EXPENSES = [
  ['Supermercado', '$ 18.450'],
  ['Internet', '$ 15.990'],
  ['Farmacia', '$ 6.120'],
  ['Colectivo', '$ 2.300'],
];

function drawStatusBar(g) {
  g.fillStyle = INK;
  g.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  g.fillText('9:41', 52, 66);

  for (let i = 0; i < 4; i += 1) {
    const bh = 8 + i * 4;
    g.beginPath();
    g.roundRect(444 + i * 10, 62 - bh, 6, bh, 2);
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(496, 44, 46, 22, 6);
  g.stroke();
  g.beginPath();
  g.roundRect(500, 48, 34, 14, 3);
  g.fill();
}

/** Pantalla de respaldo mientras el video real de la PWA termina de precargar. */
export function drawFallbackScreen(g, w, h) {
  g.fillStyle = '#F3F7FC';
  g.fillRect(0, 0, w, h);
  drawStatusBar(g);
  g.save();
  g.translate(30, 80);
  g.fillStyle = '#10112F';
  g.font = '700 48px "Plus Jakarta Sans", system-ui, sans-serif';
  g.fillText('Gastos', 40, 130);
  g.fillStyle = BLUE;
  g.beginPath();
  g.roundRect(40, 170, 463, 210, 34);
  g.fill();
  g.fillStyle = '#fff';
  g.font = '400 30px "Plus Jakarta Sans", system-ui, sans-serif';
  g.fillText('Total del mes', 72, 232);
  g.font = '800 66px "Plus Jakarta Sans", system-ui, sans-serif';
  g.fillText('$ 42.860', 72, 330);
  FALLBACK_EXPENSES.forEach(([name, amount], i) => {
    const y = 420 + i * 136;
    g.fillStyle = '#fff';
    g.beginPath();
    g.roundRect(40, y, 463, 116, 26);
    g.fill();
    g.fillStyle = '#10112F';
    g.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
    g.fillText(name, 72, y + 70);
    g.textAlign = 'right';
    g.fillText(amount, 471, y + 70);
    g.textAlign = 'left';
  });
  g.fillStyle = BLUE;
  g.beginPath();
  g.arc(440, 1060, 54, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.font = '400 76px "Plus Jakarta Sans", system-ui, sans-serif';
  g.fillText('+', 417, 1086);
  g.restore();
}

/** Crea una CanvasTexture y la vuelve a dibujar cuando las fuentes locales terminan de cargar. */
export function useCanvasTexture(draw) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = TEX_W;
    c.height = TEX_H;
    const g = c.getContext('2d');
    draw(g, TEX_W, TEX_H);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { canvas: c, ctx: g, texture: t };
  }, [draw]);

  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      draw(tex.ctx, TEX_W, TEX_H);
      tex.texture.needsUpdate = true;
    });
    return () => {
      alive = false;
      tex.texture.dispose();
    };
  }, [draw, tex]);

  return tex.texture;
}

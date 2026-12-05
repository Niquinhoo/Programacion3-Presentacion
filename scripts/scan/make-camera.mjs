// Prepara la "cámara" simulada para grabar el escáner sin teléfono:
//  - ticket.png / ticket-faded.png: el ticket de prueba (ticket.html) con fondo transparente.
//  - camera.mjpeg: 720 × 1080 a 30 fps (lo que Chrome entrega al pedir 1920 × 1080); el ticket entra moviéndose y queda quieto en el recuadro guía.
//    Chrome lo usa como cámara con --use-file-for-fake-video-capture.
//  - ticket-faded.jpg: foto del ticket gastado, para elegirla desde la galería (lectura dudosa).
// Uso: node scripts/scan/make-camera.mjs   (salida en scripts/scan/out, ignorada por git)
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.PLAYWRIGHT_MODULE || resolve(process.env.USERPROFILE, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }

const here = resolve('scripts/scan');
const out = resolve(here, 'out');
mkdirSync(out, { recursive: true });

const browser = await playwright.chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 440, height: 1200 } });
for (const [name, query] of [['ticket', ''], ['ticket-faded', '?faded=1']]) {
  await page.goto(pathToFileURL(resolve(here, 'ticket.html')).href + query);
  await page.locator('.ticket').screenshot({ path: resolve(out, `${name}.png`), omitBackground: true });
}
await browser.close();

const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
// Mesa oscura con grano y viñeta; el ticket al 80 % para que entre en el recuadro guía (~389 px de ancho) y apenas girado.
const table = 'color=c=0x2A2320:s=720x1080:d=7:r=30,format=yuv420p,noise=alls=10:allf=t,vignette=PI/4';
const angle = '0.3*PI/180';
const tilt = `scale=iw*0.85:-1,rotate=${angle}:c=none:ow=rotw(${angle}):oh=roth(${angle})`;
// Entra desde abajo a la derecha temblando y se asienta a los 1,6 s (smoothstep).
const e = "(st(0,clip(t/1.6,0,1))*0+ld(0)*ld(0)*(3-2*ld(0)))";
const x = `(W-w)/2+220*(1-${e})+7*sin(t*17)*(1-${e})`;
const y = `(H-h)/2+320*(1-${e})+7*cos(t*13)*(1-${e})`;

ffmpeg(['-f', 'lavfi', '-i', table, '-i', resolve(out, 'ticket.png'),
  '-filter_complex', `[1]${tilt}[t];[0][t]overlay=x='${x}':y='${y}':eval=frame,format=yuvj420p`,
  '-t', '7', '-q:v', '3', resolve(out, 'camera.mjpeg')]);

ffmpeg(['-f', 'lavfi', '-i', table.replace('d=7', 'd=1'), '-i', resolve(out, 'ticket-faded.png'),
  '-filter_complex', `[1]${tilt}[t];[0][t]overlay=(W-w)/2:(H-h)/2`, '-frames:v', '1', '-q:v', '3', resolve(out, 'ticket-faded.jpg')]);

console.log('Listo: scripts/scan/out/');

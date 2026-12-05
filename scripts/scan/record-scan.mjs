// Graba el escáner real de la PWA con la cámara simulada (make-camera.mjs) en un viewport de iPhone.
// Dos tomas, cada una con las marcas de tiempo de lo que pasa en pantalla (para cortar los pasos):
//  - camara: cámara guiada → disparo → optimización → Tesseract → guardar.
//  - galeria: ticket gastado desde la galería → lectura dudosa → consulta a la IA → lectura del teléfono.
// Requiere la app en modo localStorage (sin Firebase), por ejemplo desde Programacion3/pwa:
//   VITE_FIREBASE_API_KEY= VITE_FIREBASE_PROJECT_ID= VITE_FIREBASE_APP_ID= npx vite --port 5190
// Uso: node scripts/scan/record-scan.mjs  →  hyperframes/assets/scan-*.webm + scan-marks.json
import { createRequire } from 'node:module';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.PLAYWRIGHT_MODULE || resolve(process.env.USERPROFILE, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }

const url = process.env.PWA_URL || 'http://127.0.0.1:5190';
const scan = resolve('scripts/scan/out');
const assets = resolve('hyperframes/assets');
const tmp = resolve(assets, '.rec');
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['camera'] };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const button = (page, name) => page.getByRole('button', { name, exact: true });
const cardStatus = (page) => page.locator('.receipt-status [role=status]');

const browser = await playwright.chromium.launch({
  headless: true,
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${resolve(scan, 'camera.mjpeg')}`],
});

// Contexto grabado con marcas: t() son los segundos desde que arrancó el video.
async function take(name, storageState, run) {
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const ctx = await browser.newContext({ ...phone, storageState, recordVideo: { dir: tmp, size: phone.viewport } });
  const start = Date.now();
  const marks = {};
  const mark = (key) => { marks[key] = +((Date.now() - start) / 1000).toFixed(2); };
  const page = await ctx.newPage();
  page.on('console', (msg) => { if (msg.text().startsWith('Ticket leído')) marks.log = msg.text(); });
  page.setDefaultTimeout(60000);
  await page.goto(url);
  await page.getByRole('heading', { name: 'Movimientos recientes' }).waitFor();
  await run(page, mark, marks);
  const video = page.video();
  await ctx.close();
  renameSync(await video.path(), resolve(assets, `scan-${name}.webm`));
  return marks;
}

try {
  // Gastos previos y el modelo de Tesseract ya descargado (IndexedDB), como en un teléfono que ya escaneó.
  const seed = await browser.newContext(phone);
  const s = await seed.newPage();
  await s.goto(url);
  for (const [name, amount, category] of [['Farmacia', '6120', 'Otros'], ['Colectivo', '2300', 'Transporte']]) {
    await button(s, 'Cargar un gasto').click();
    await s.getByPlaceholder('Ej.: Supermercado').fill(name);
    await s.getByPlaceholder('Ej.: 25000,50').fill(amount);
    await s.getByRole('radio', { name: category, exact: true }).check();
    await button(s, 'Guardar').click();
    await s.getByTestId('expense-sheet').waitFor({ state: 'detached' });
  }
  await button(s, 'Cargar un gasto').click();
  await s.locator('input[type=file]:not([capture])').setInputFiles(resolve(scan, 'ticket-faded.jpg'));
  await cardStatus(s).filter({ hasNotText: /Optimizando|Leyendo|Revisando/ }).waitFor({ timeout: 120000 });
  const storageState = await seed.storageState({ indexedDB: true });
  await seed.close();

  const camara = await take('camara', storageState, async (page, mark, marks) => {
    await pause(1200);
    await button(page, 'Cargar un gasto').click();
    await pause(1300);
    mark('scan');
    await page.locator('.receipt-scan').click();
    await page.locator('.capture-guide').waitFor();
    mark('camera');
    await page.locator('.capture-guide.ready').waitFor();
    mark('framed');
    await page.locator('.capture-flash').waitFor();
    mark('shutter');
    await cardStatus(page).filter({ hasText: 'Leyendo' }).waitFor();
    mark('reading');
    await cardStatus(page).filter({ hasNotText: /Optimizando|Leyendo|Revisando/ }).waitFor();
    mark('read');
    marks.weight = await page.locator('.receipt-weight').innerText();
    marks.status = await cardStatus(page).innerText();
    marks.name = await page.getByPlaceholder('Ej.: Supermercado').inputValue();
    marks.amount = await page.getByPlaceholder('Ej.: 25000,50').inputValue();
    await pause(3200);
    mark('save');
    await button(page, 'Guardar').click();
    await page.getByTestId('expense-sheet').waitFor({ state: 'detached' });
    mark('saved');
    await pause(2500);
    mark('end');
  });

  const galeria = await take('galeria', storageState, async (page, mark, marks) => {
    await pause(1000);
    await button(page, 'Cargar un gasto').click();
    await pause(1200);
    mark('pick');
    await page.locator('input[type=file]:not([capture])').setInputFiles(resolve(scan, 'ticket-faded.jpg'));
    await cardStatus(page).filter({ hasText: 'Leyendo' }).waitFor();
    mark('reading');
    // La consulta a la IA sin sesión vuelve enseguida: se marca el instante en que aparece el aviso.
    await page.waitForFunction(() => /Revisando el ticket con IA/.test(document.querySelector('.receipt-status [role=status]')?.textContent ?? ''), null, { polling: 'raf', timeout: 60000 });
    mark('ai');
    await cardStatus(page).filter({ hasNotText: /Optimizando|Leyendo|Revisando/ }).waitFor();
    mark('read');
    marks.status = await cardStatus(page).innerText();
    marks.name = await page.getByPlaceholder('Ej.: Supermercado').inputValue();
    marks.amount = await page.getByPlaceholder('Ej.: 25000,50').inputValue();
    await pause(4000);
    mark('end');
  });

  writeFileSync(resolve(assets, 'scan-marks.json'), JSON.stringify({ camara, galeria }, null, 2));
  console.log(JSON.stringify({ camara, galeria }, null, 2));
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}

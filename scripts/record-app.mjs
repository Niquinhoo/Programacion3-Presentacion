// Graba la PWA real de ExpenseTracker en un viewport de iPhone para la pantalla del teléfono 3D.
// Requiere el servidor de la app en modo localStorage (sin Firebase), por ejemplo desde Programacion3/pwa:
//   VITE_FIREBASE_API_KEY= VITE_FIREBASE_PROJECT_ID= VITE_FIREBASE_APP_ID= npx vite --port 5190
// Uso: node scripts/record-app.mjs   →  public/clips/app-demo.webm (convertir a mp4 con ffmpeg)
import { createRequire } from 'node:module';
import { mkdirSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.PLAYWRIGHT_MODULE || resolve(process.env.USERPROFILE, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }

const url = process.env.PWA_URL || 'http://127.0.0.1:5190';
const out = resolve('public/clips');
const tmp = resolve(out, '.rec');
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const button = (page, name) => page.getByRole('button', { name, exact: true });

async function addExpense(page, name, amount, category, delay = 0) {
  await button(page, 'Cargar un gasto').click();
  await pause(delay * 8);
  await page.getByPlaceholder('Ej.: Supermercado').pressSequentially(name, { delay });
  await page.getByPlaceholder('Ej.: 25000,50').pressSequentially(amount, { delay });
  await pause(delay * 4);
  await page.getByRole('radio', { name: category, exact: true }).check();
  await pause(delay * 6);
  await button(page, 'Guardar').click();
  await page.getByTestId('expense-sheet').waitFor({ state: 'detached' });
}

const browser = await playwright.chromium.launch({ headless: true });
try {
  // 1. Datos de partida sin grabar: así el video arranca con movimientos cargados.
  const seed = await browser.newContext(phone);
  const s = await seed.newPage();
  await s.goto(url);
  await addExpense(s, 'Farmacia', '6120', 'Otros');
  await addExpense(s, 'Colectivo', '2300', 'Transporte');
  await addExpense(s, 'Internet', '15990', 'Servicios');
  const storageState = await seed.storageState();
  await seed.close();

  // 2. Recorrido grabado, a ritmo de persona.
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const ctx = await browser.newContext({ ...phone, storageState, recordVideo: { dir: tmp, size: phone.viewport } });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.getByRole('heading', { name: 'Movimientos recientes' }).waitFor();
  await pause(2200);
  await addExpense(page, 'Supermercado', '18450', 'Alimentos', 90);
  await pause(2200);
  await page.getByRole('link', { name: 'Gastos', exact: true }).click();
  await pause(1800);
  await button(page, 'Semana').click();
  await pause(1200);
  await page.locator('.listing-page').getByRole('link', { name: /Ver detalle de Supermercado/ }).click();
  await pause(2400);
  await page.goBack();
  await pause(1200);
  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await pause(2200);
  await page.getByRole('link', { name: 'Inicio', exact: true }).click();
  await pause(1500);
  const video = page.video();
  await ctx.close();
  renameSync(await video.path(), resolve(out, 'app-demo.webm'));
  rmSync(tmp, { recursive: true, force: true });
  console.log('Listo: public/clips/app-demo.webm');
} finally {
  await browser.close();
}

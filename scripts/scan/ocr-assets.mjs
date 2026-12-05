// Datos reales del OCR para la animación del paso 3, con el código de la propia app (servida por Vite):
//  - captured.png: la foto que entrega la cámara guiada (recorte del recuadro, 720p).
//  - binarized.png: lo que recibe Tesseract (prepareForOcr: gris + umbral adaptativo de Bradley).
//  - ocr-lines.json: renglones con su recuadro y confianza, y la lectura final (parseReceipt).
// Requiere la app en modo localStorage en PWA_URL y scripts/scan/out/camera.mjpeg (make-camera.mjs).
// Uso: node scripts/scan/ocr-assets.mjs  →  hyperframes/assets/
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(process.env.PLAYWRIGHT_MODULE || resolve(process.env.USERPROFILE, '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }

const url = process.env.PWA_URL || 'http://127.0.0.1:5190';
const assets = resolve('hyperframes/assets');
const browser = await playwright.chromium.launch({
  headless: true,
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${resolve('scripts/scan/out/camera.mjpeg')}`],
});
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ['camera'] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  await page.goto(url);
  await page.getByRole('button', { name: 'Cargar un gasto', exact: true }).click();
  await page.locator('.receipt-scan').click();
  const preview = page.locator('.receipt-preview');
  await preview.waitFor();
  const out = await preview.evaluate(async (img) => {
    const { prepareForOcr } = await import('/src/services/ocr.js');
    const { parseReceipt } = await import('/src/utils/receipt/parseReceipt.js');
    // El navegador no resuelve 'tesseract.js': se toma la URL que Vite reescribió dentro de ocr.js.
    const ocrSource = await (await fetch('/src/services/ocr.js')).text();
    const tesseract = await import(ocrSource.match(/import\(["']([^"']*tesseract[^"']*)["']\)/)[1]);
    const { createWorker, PSM } = tesseract.createWorker ? tesseract : tesseract.default; // interop CommonJS
    const source = await createImageBitmap(await (await fetch(img.src)).blob());
    const photo = document.createElement('canvas');
    photo.width = source.width;
    photo.height = source.height;
    photo.getContext('2d').drawImage(source, 0, 0);
    const bw = prepareForOcr(source);
    // Mismos parámetros que src/services/ocr.js, pidiendo además los renglones con su recuadro.
    const worker = await createWorker('spa', 1);
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_COLUMN, preserve_interword_spaces: '1', user_defined_dpi: '300' });
    const { data } = await worker.recognize(bw, {}, { blocks: true, text: true });
    await worker.terminate();
    const lines = data.blocks.flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
      .map((l) => ({ text: l.text.trim(), confidence: Math.round(l.confidence), bbox: l.bbox }))
      .filter((l) => l.text);
    return {
      photo: photo.toDataURL('image/png'),
      binarized: bw.toDataURL('image/png'),
      size: { width: bw.width, height: bw.height },
      confidence: Math.round(data.confidence),
      lines,
      parsed: parseReceipt(data.text, data.confidence),
    };
  });
  writeFileSync(resolve(assets, 'captured.png'), Buffer.from(out.photo.split(',')[1], 'base64'));
  writeFileSync(resolve(assets, 'binarized.png'), Buffer.from(out.binarized.split(',')[1], 'base64'));
  delete out.photo;
  delete out.binarized;
  writeFileSync(resolve(assets, 'ocr-lines.json'), JSON.stringify(out, null, 2));
  console.log(out.confidence, out.parsed, out.lines.length, 'renglones');
} finally {
  await browser.close();
}

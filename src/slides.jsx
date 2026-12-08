import QrCode from './QrCode.jsx';
import { VIBRATION_LIST } from './scene/vibration.js';

// Contenido de cada diapositiva. `side` indica dónde va el texto: el teléfono ocupa el otro lado.
export const SLIDES = [
  {
    id: 'portada',
    side: 'left',
    kicker: 'Programación III · UNViMe · Sprints 1 a 4',
    title: 'ExpenseTracker',
    body: (
      <>
        <p>
          PWA de gastos en ARS: cámara guiada, OCR + IA, comprobantes WebP y respuesta háptica.
        </p>
        <div className="metrics">
          <div className="metric"><strong>4 sprints</strong><span>STP1 → STP4</span></div>
          <div className="metric"><strong>53 commits</strong><span>24 en STP4</span></div>
          <div className="metric"><strong>76 tests</strong><span>unitarios PWA</span></div>
          <div className="metric"><strong>Cloudflare</strong><span>Worker + HTTPS</span></div>
        </div>
      </>
    ),
  },
  {
    id: 'evolucion',
    side: 'right',
    kicker: 'Recorrido · STP1 → STP4',
    title: 'De prototipo a PWA completa',
    body: (
      <>
        <div className="timeline">
          <div className="sprint-row">
            <span className="sprint-tag">STP1 · 13</span>
            <p><b>Expo / React Native</b> — UI base en memoria.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP2 · +8</span>
            <p><b>PWA React + Vite + D1</b> — Offline · Lighthouse <b>100/100</b>.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP3 · +8</span>
            <p><b>Context + Firestore</b> — Tiempo real + caché IndexedDB.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP4 · +24</span>
            <p><b>Solo PWA</b> — Cámara guiada, OCR + IA, Cloudinary y hápticos.</p>
          </div>
        </div>
        <p className="note">
          En <b>STP4</b> retiramos Expo (<b>−13.918 líneas</b>) para sostener una sola base.
        </p>
      </>
    ),
  },
  {
    id: 'react-vs-rn',
    side: 'center',
    kicker: 'Qué podés hacer con cada uno',
    title: 'React PWA vs React Native',
    body: (
      <>
        <div className="versus-head">
          <span className="versus-pill pwa">← React PWA (web)</span>
          <span className="versus-pill native">React Native (nativo) →</span>
        </div>
        <div className="versus-grid">
          <div className="versus-row">
            <span className="versus-topic">Distribución</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">URL directa, sin tiendas</div>
              <div className="versus-cell native">App Store / Play Store</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Actualizaciones</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Al instante al abrir la URL</div>
              <div className="versus-cell native">Binario, revisión o envío OTA</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Hardware y sensores</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Cámara, GPS · iOS limitado</div>
              <div className="versus-cell native">Acceso total: hápticos, BT, NFC</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Alcance ideal</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Gestión de datos multiplataforma</div>
              <div className="versus-cell native">Gráficos intensivos o 2° plano</div>
            </div>
          </div>
        </div>
        <p className="note">
          Mismo React, distinto alcance: URL directa y control de cámara definieron la PWA.
        </p>
      </>
    ),
  },
  {
    id: 'por-que-pwa',
    side: 'right',
    kicker: 'La Web como Plataforma Abierta',
    title: 'Los 3 pilares de la PWA',
    body: (
      <>
        <div className="pillars">
          <div className="pillar">
            <span className="pillar-num">01</span>
            <div>
              <h3>Web App Manifest</h3>
              <p>Instalable en modo <span className="pill-mono">standalone</span> directo desde una URL.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Service Worker + HTTPS</h3>
              <p>Proxy offline-first; <span className="pill-mono">applyWhenIdle()</span> actualiza solo en reposo.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>APIs Web + Mejora Progresiva</h3>
              <p>Cámara, IndexedDB y vibración: degrada sin romperse si falta soporte.</p>
            </div>
          </div>
        </div>
      </>
    ),
  },
  {
    id: 'camara-permisos',
    side: 'left',
    kicker: 'Código real · Cámara y Captura',
    title: 'Cámara guiada y permisos',
    codeTabs: [
      {
        label: 'imageQuality.js',
        path: 'pwa/src/utils/imageQuality.js',
        badge: 'L5–L61',
        code: `export const QUALITY_THRESHOLDS = {
  minBrightness: 75, maxGlare: 0.12, minContrast: 22,
  minSharpness: 150, minTextDensity: 0.04, maxMotion: 14,
};
// Varianza del laplaciano (4 vecinos) en escala de grises:
const lap = gray[i-1] + gray[i+1] + gray[i-w] + gray[i+w] - 4 * gray[i];
const sharpness = lapSq / count - (lapSum / count) ** 2;`,
        note: 'JS puro: mide luz, reflejo, nitidez y movimiento antes de llamar al OCR.',
      },
      {
        label: 'useFrameAnalysis.js',
        path: 'pwa/src/components/receipt-capture/useFrameAnalysis.js',
        badge: 'L5–L47',
        code: `const ANALYSIS_EVERY_MS = 200;
const HOLD_MS = 900; // encuadre estable antes del disparo

const { metrics } = measureCanvas(grabGuide(el, guide.current), prev);
if (evaluateQuality(metrics).ok) {
  goodSince ||= now;
  const progress = Math.min(1, (now - goodSince) / HOLD_MS);
  if (progress >= 1) callbacks.current.onSteady();
} else { goodSince = 0; }`,
        note: 'Analiza el recuadro guía cada 200 ms; tras 0,9 s en verde dispara sola.',
      },
      {
        label: 'useCamera.js',
        path: 'pwa/src/hooks/useCamera.js',
        badge: 'L11–L50',
        code: `const stream = await navigator.mediaDevices.getUserMedia({
  video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } },
});
const track = stream.getVideoTracks()[0];
const caps = track.getCapabilities?.() ?? {};
setTorch({ available: Boolean(caps.torch), on: false });
if (caps.focusMode?.includes('continuous'))
  track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });`,
        note: 'Permiso just-in-time + enfoque continuo + linterna; si falla, cae a galería.',
      },
    ],
    body: null,
  },
  {
    id: 'red-neuronal',
    side: 'left',
    kicker: 'Cómo lee el ticket',
    title: 'OCR local y respaldo con IA',
    body: (
      <>
        <ol>
          <li><b>OCR local (LSTM):</b> Tesseract.js + umbral de Bradley, gratis y sin red.</li>
          <li><b>Respaldo IA:</b> solo si la confianza baja de <b>80</b> o falta el total (<span className="pill-mono">clairic-flash</span>).</li>
          <li><b>Optimización:</b> agrupar en <b>2 pasadas</b> bajó de 39,2 a <b>20,4 neuronas</b> por ticket.</li>
        </ol>
        <div className="metrics">
          <div className="metric"><strong>OCR 65 → 1,8 s</strong><span>respuesta Worker</span></div>
          <div className="metric"><strong>1.725 tokens</strong><span>~16 neuronas</span></div>
          <div className="metric"><strong>~490 / día</strong><span>gratis · tope US$ 0,50</span></div>
        </div>
      </>
    ),
  },
  {
    id: 'flujo',
    side: 'left',
    kicker: 'Paso a paso · App real',
    title: 'Escanear un comprobante',
    // Cada paso tiene su clip en public/clips/escaner-0N.mp4 (hyperframes/compositions/paso-N.html).
    steps: [
      { label: 'Cámara guiada', text: 'Evalúa luz, reflejo, nitidez y quietud cada 200 ms; dispara sola a los 0,9 s.' },
      { label: 'Optimizar a WebP', text: 'Redimensiona en <canvas> a WebP 0,6 sin librerías: 64 → 21 KB (−67 %).' },
      { label: 'OCR local (LSTM)', text: 'Umbral de Bradley + Tesseract en el teléfono, sin red (confianza 90/100).' },
      { label: 'IA si duda', text: 'Si duda (< 80), el Worker aplica cuota y consulta IA. Siempre confirmás.' },
      { label: 'Cloudinary + Firestore', text: 'WebP al CDN (miniatura 1,5 KB); Firestore guarda solo datos y URL.' },
    ],
    body: <p className="note">→ avanza el paso · app real en pantalla</p>,
  },
  {
    id: 'peticiones',
    side: 'left',
    kicker: 'Recorrido técnico · Red',
    title: 'Cómo viajan las peticiones',
    quietThreads: true, // el diagrama ocupa la pantalla: los hilos no se abren acá
    // Cada paso elige un flujo de src/scene/requestFlows.js; el diagrama isométrico 3D lo anima salto por salto.
    steps: [
      { label: 'Detectar ticket (IA)', text: 'OCR local primero. Si duda (< 80), el Worker valida token RS256 + cuota y llama a IA (1,8 s).' },
      { label: 'Guardar gasto', text: 'WebP directo a Cloudinary (unsigned). setDoc escribe en caché local: UI instantánea.' },
      { label: 'Sin conexión', text: 'Sin red, datos en caché Firestore y foto en cola IndexedDB hasta volver online.' },
      { label: 'Borrar comprobante', text: 'El Worker verifica en Firestore (409 si sigue en uso) y firma el borrado SHA-1.' },
    ],
    body: <p className="note">→ avanza el flujo · azul = pedido · celeste = respuesta</p>,
  },
  {
    id: 'arquitectura',
    side: 'right',
    kicker: 'Arquitectura, Offline y Seguridad',
    title: 'Capas limpias y borde seguro',
    body: (
      <>
        <div className="pillars">
          <div className="pillar">
            <span className="pillar-num">01</span>
            <div>
              <h3>3 capas desacopladas</h3>
              <p>Pantallas → Hooks / <span className="pill-mono">ExpensesContext</span> → Servicios aislados.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Offline-first doble</h3>
              <p>Caché documental de Firestore + cola persistente de fotos en IndexedDB.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>Borde seguro</h3>
              <p>Cuotas, validación y firmas en el Worker — cero secretos en <span className="pill-mono">VITE_*</span>.</p>
            </div>
          </div>
        </div>
      </>
    ),
  },
  {
    id: 'vibracion',
    side: 'left',
    kicker: 'Sensor · Mejora Progresiva',
    title: 'Vibration API en cada acción',
    vibrationPatterns: VIBRATION_LIST,
    body: (
      <p className="note">
        <b>14 patrones + 6 de laboratorio</b> con un único listener <span className="pill-mono">data-vibration</span> · degrada en Safari iOS.
      </p>
    ),
  },
  {
    id: 'cierre',
    side: 'left',
    kicker: 'Conclusión · Demo en vivo',
    title: '¿Preguntas?',
    body: (
      <>
        <p className="note">
          «Para gestión de datos, distribuir por URL y controlar la cámara hizo de la PWA la mejor decisión.»
        </p>
        <div className="qr-card">
          <QrCode />
          <div className="qr-meta">
            <strong>Probá ExpenseTracker en vivo</strong>
            <span className="qr-url">https://expense-tracker-pwa-stp4.nicotrib699.workers.dev</span>
            <p className="note" style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              <b>53 commits</b> · <b>76 tests</b> · <b>4 sprints</b>
            </p>
          </div>
        </div>
      </>
    ),
  },
];

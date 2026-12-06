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
          PWA para registrar gastos en pesos argentinos: cámara guiada, OCR local con respaldo de IA,
          comprobantes WebP en Cloudinary y vibración háptica.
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
            <p><b>Expo / React Native</b> — interfaz base y 3 gastos fijos en memoria, sin persistencia.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP2 · +8</span>
            <p><b>PWA React + Vite + D1</b> — Cache API offline · Lighthouse <b>100</b> Acc / <b>100</b> BP.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP3 · +8</span>
            <p><b>Context + Firestore</b> — tiempo real <span className="pill-mono">onSnapshot</span> y caché en IndexedDB.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP4 · +24</span>
            <p><b>Solo PWA</b> — cámara guiada, OCR + IA, WebP en Cloudinary y Vibration API.</p>
          </div>
        </div>
        <p className="note">
          En <b>STP4</b> retiramos Expo (<b>−13.918 líneas</b>): mantener dos bases sin trabajo nuevo
          multiplica el costo sin aportar valor.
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
              <div className="versus-cell pwa">Enlace web directo, sin tiendas ni comisiones</div>
              <div className="versus-cell native">App Store, Play Store o Expo Go al desarrollar</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Actualizaciones</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Cada mejora llega al instante al abrir la URL</div>
              <div className="versus-cell native">Nuevo binario y revisión de tienda, o envío OTA</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Hardware y sensores</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Cámara, GPS y offline; limitado en iOS (sin vibración)</div>
              <div className="versus-cell native">Acceso total en iOS y Android: hápticos, Bluetooth, NFC</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Alcance ideal</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Gestión de datos y una sola base para web, PC y móvil</div>
              <div className="versus-cell native">Apps intensivas en gráficos, 2° plano o hardware nativo</div>
            </div>
          </div>
        </div>
        <p className="note">
          Mismo conocimiento de React, distintas capacidades: para <b>ExpenseTracker</b>, distribuir por
          URL y controlar la cámara pesó más que los hápticos en iPhone.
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
              <p>Modo <span className="pill-mono">standalone</span>, íconos 192/512 maskable y entrega directa por URL sin tiendas.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Service Worker + HTTPS</h3>
              <p>Ciclo <span className="pill-mono">register → install → activate</span>. Con <span className="pill-mono">applyWhenIdle()</span> evita recargar en medio de un escaneo.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>APIs Web + Mejora Progresiva</h3>
              <p>Cámara, IndexedDB y vibración: si un navegador no soporta un sensor (Safari iOS), la app degrada sin romperse.</p>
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
// Laplaciano de 4 vecinos sobre escala de grises BT.601:
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    const lap = gray[i-1] + gray[i+1] + gray[i-width] + gray[i+width] - 4 * gray[i];
    lapSum += lap; lapSq += lap * lap; count++;
  }
}
const lapMean = count ? lapSum / count : 0;
const sharpness = count ? lapSq / count - lapMean ** 2 : 0;`,
        note: 'Puro JavaScript sin librerías: calcula brillo, reflejo, movimiento y varianza del laplaciano antes de llamar al OCR.',
      },
      {
        label: 'useFrameAnalysis.js',
        path: 'pwa/src/components/receipt-capture/useFrameAnalysis.js',
        badge: 'L5–L47',
        code: `const ANALYSIS_EVERY_MS = 200;
const HOLD_MS = 900; // encuadre estable antes del disparo

const shot = grabGuide(element, guide.current, ANALYSIS_WIDTH);
const { gray, metrics } = measureCanvas(shot, previous);
previous = gray;
const result = evaluateQuality(metrics);
if (result.ok) {
  if (!wasOk) callbacks.current.onFramed();
  goodSince ||= now;
  const progress = Math.min(1, (now - goodSince) / HOLD_MS);
  setHold(progress);
  if (progress >= 1) { goodSince = 0; callbacks.current.onSteady(); }
} else { goodSince = 0; setHold(0); }`,
        note: 'Analiza solo el recorte del recuadro guía cada 200 ms; con todo en verde 0,9 s seguidos dispara solo y vibra.',
      },
      {
        label: 'useCamera.js',
        path: 'pwa/src/hooks/useCamera.js',
        badge: 'L11–L50',
        code: `// Just-in-time: se saltea la intro si el permiso ya estaba dado
const status = await navigator.permissions.query({ name: 'camera' });
const stream = await navigator.mediaDevices.getUserMedia({
  audio: false,
  video: {
    facingMode: { ideal: 'environment' },
    width: { ideal: 1920 }, height: { ideal: 1080 },
  },
});
const track = stream.getVideoTracks()[0];
const capabilities = track.getCapabilities?.() ?? {};
setTorch({ available: Boolean(capabilities.torch), on: false });
if (capabilities.focusMode?.includes('continuous')) {
  track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] })
    .catch(() => {});
}`,
        note: 'Pre-Permission Dialog propio + enfoque continuo en Android + linterna si el dispositivo la expone; si falla, degrada a galería.',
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
          <li><b>Tesseract.js (LSTM)</b> en español corre local, gratis y sin red tras umbral adaptativo de <b>Bradley</b>.</li>
          <li>Si la confianza baja de <b>80</b> o falta el total, el Worker consulta <b>Workers AI</b> (<span className="pill-mono">clairic-flash</span>).</li>
          <li>Medición real (28/11, ticket <i>D AMORE</i> <b>$ 11.700</b>): al agrupar campos en <b>2 pasadas</b> bajamos de 39,2 a 20,4 neuronas.</li>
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
      { label: 'Cámara guiada', text: 'Mide luz, reflejo, nitidez (laplaciano) y movimiento cada 200 ms; tras 0,9 s estables dispara sola y recorta el ticket.' },
      { label: 'Optimizar a WebP', text: '<canvas> a máx. 1200 px y toBlob WebP 0,6 sin librerías: 64 KB → 21 KB en la demo (128 KB → 18 KB en producción).' },
      { label: 'OCR local (LSTM)', text: 'Gris + umbral adaptativo Bradley y Tesseract.js en el teléfono, gratis y sin red: confianza 90/100 (≥ 80, sin llamar a la IA).' },
      { label: 'IA si duda', text: 'Con confianza < 80 (67 en ticket gastado) o sin total, el Worker valida token RS256, aplica cuota (10/min, tope US$ 0,50) y consulta IA. Siempre confirma la persona.' },
      { label: 'Cloudinary + Firestore', text: 'La foto WebP va al CDN (miniatura 144×144 de 1,5 KB); Firestore guarda solo los datos y receiptUrl en tiempo real.' },
    ],
    body: <p className="note">→ avanza el paso · el teléfono muestra la app real</p>,
  },
  {
    id: 'peticiones',
    side: 'left',
    kicker: 'Recorrido técnico · Red',
    title: 'Cómo viajan las peticiones',
    quietThreads: true, // el diagrama ocupa la pantalla: los hilos no se abren acá
    // Cada paso elige un flujo de src/scene/requestFlows.js; el diagrama isométrico 3D lo anima salto por salto.
    steps: [
      { label: 'Detectar ticket (IA)', text: 'Tesseract corre en el teléfono. Con confianza < 80 la PWA manda el JPEG 720p (≤ 1 MiB) al Worker: valida el ID token RS256, reserva cuota (10/min · tope US$ 0,50) y recién ahí llama a Workers AI con corte de 10 s. Lectura real: 1,8 s.' },
      { label: 'Guardar gasto', text: 'El WebP (~18 KB) va directo a Cloudinary con un preset unsigned, sin pasar por el Worker. Firestore guarda solo datos + secure_url: setDoc escribe primero en la caché de IndexedDB y onSnapshot pinta el gasto antes de que confirme el servidor.' },
      { label: 'Sin conexión', text: 'Sin red el gasto igual se guarda en la caché local y el Blob espera en la cola de IndexedDB. Al evento online la cola sube la foto y completa receiptUrl con updateDoc: hasta 8 intentos.' },
      { label: 'Borrar comprobante', text: 'Borrar en Cloudinary exige el API Secret, así que firma el Worker (SHA-1). Antes consulta Firestore con limit 1: si algún gasto todavía usa la URL responde 409 y no borra nada.' },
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
              <h3>Separación en 3 capas</h3>
              <p>Pantallas → Hooks / <span className="pill-mono">ExpensesContext</span> → Servicios (<span className="pill-mono">firebase</span>, <span className="pill-mono">cloudinary</span>, <span className="pill-mono">vibration</span>, <span className="pill-mono">receiptQueue</span>).</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Offline-First doble</h3>
              <p>Firestore cachea documentos en IndexedDB y la cola de fotos en IndexedDB reintenta hasta <b>8 veces</b> al volver <span className="pill-mono">online</span>.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>Worker en el borde</h3>
              <p>Borrado firmado SHA-1 en Cloudinary solo si no hay referencias (<b>409</b> si sigue en uso). Secretos en Worker, nunca en <span className="pill-mono">VITE_*</span>.</p>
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
        <b>14 variaciones en uso + 6 de laboratorio</b> mediante un único listener global con{' '}
        <span className="pill-mono">data-vibration</span>. En Safari iOS degrada con interruptor deshabilitado.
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
          «No hay una tecnología superior en todo: para gestión de datos, distribuir por URL y
          controlar la cámara sin fricción hizo de la PWA la mejor decisión.»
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

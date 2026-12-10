import QrCode from './QrCode.jsx';
import { VIBRATION_LIST } from './scene/vibration.js';

// Contenido de cada diapositiva. `side` indica dónde va el texto: el teléfono ocupa el otro lado.
export const SLIDES = [
  {
    id: 'portada',
    side: 'left',
    kicker: 'Programación III · UNViMe · El desafío',
    title: 'ExpenseTracker',
    body: (
      <>
        <p>
          Anotar gastos: un problema que todos conocen, para que la atención vaya a la tecnología.
        </p>
        <div className="metrics">
          <div className="metric"><strong>4 sprints</strong><span>una capa nueva en cada uno</span></div>
          <div className="metric"><strong>2 plataformas</strong><span>React Native y PWA</span></div>
          <div className="metric"><strong>1 decisión</strong><span>tomada con evidencia</span></div>
          <div className="metric"><strong>1 URL</strong><span>para probarla</span></div>
        </div>
      </>
    ),
  },
  {
    id: 'evolucion',
    side: 'right',
    kicker: 'Sprints · Curva de aprendizaje',
    title: 'Una capa nueva por sprint',
    body: (
      <>
        <div className="timeline">
          <div className="sprint-row">
            <span className="sprint-tag">STP1</span>
            <p><b>Componentes</b> — Expo / React Native, en el celular sin compilar.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP2</span>
            <p><b>La web</b> — la misma app en React + Vite como PWA.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP3</span>
            <p><b>Datos</b> — Context + Firestore en las dos apps.</p>
          </div>
          <div className="sprint-row">
            <span className="sprint-tag">STP4</span>
            <p><b>Dispositivo</b> — cámara, nube y sensor en un solo proyecto.</p>
          </div>
        </div>
        <p className="note">
          Cada sprint termina con algo que <b>funciona y se publica</b>: entregar, corregir, ajustar.
        </p>
      </>
    ),
  },
  {
    id: 'herramientas',
    side: 'right',
    kicker: 'Las herramientas',
    title: 'Expo y Vite no son lo mismo',
    body: (
      <>
        <div className="versus-head">
          <span className="versus-pill pwa">Vite + React</span>
          <span className="versus-pill native">Expo + React Native</span>
        </div>
        <div className="versus-grid">
          <div className="versus-row">
            <span className="versus-topic">Qué es</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Herramienta de build</div>
              <div className="versus-cell native">Plataforma completa</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Qué entrega</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Archivos estáticos para un servidor</div>
              <div className="versus-cell native">Un binario por sistema (o Expo Go)</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Qué esconde</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Casi nada: la web ya es la plataforma</div>
              <div className="versus-cell native">Xcode, Android Studio, firmas y módulos nativos</div>
            </div>
          </div>
        </div>
        <p className="note">
          Vite resuelve un problema chico porque la web ya está resuelta; Expo, uno grande.
        </p>
      </>
    ),
  },
  {
    id: 'react-vs-rn',
    side: 'center',
    kicker: 'Mismo modelo, distinto destino',
    title: 'React vs React Native',
    body: (
      <>
        <div className="versus-head">
          <span className="versus-pill pwa">← React (web)</span>
          <span className="versus-pill native">React Native →</span>
        </div>
        <div className="versus-grid">
          <div className="versus-row">
            <span className="versus-topic">Qué dibuja</span>
            <div className="versus-cols">
              <div className="versus-cell pwa"><span className="pill-mono">div</span> · <span className="pill-mono">p</span> → HTML</div>
              <div className="versus-cell native"><span className="pill-mono">View</span> · <span className="pill-mono">Text</span> → vistas nativas</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Estilos</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">CSS, con cascada</div>
              <div className="versus-cell native">Objetos de estilo, sin cascada</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Navegación</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">URL e historial</div>
              <div className="versus-cell native">Pilas de pantallas</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Arquitectura</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Navegador, API y base, separados</div>
              <div className="versus-cell native">Todo dentro de un binario</div>
            </div>
          </div>
        </div>
        <p className="note">
          <b>Learn once, write anywhere:</b> la sintaxis cambia porque cambia el destino.
        </p>
      </>
    ),
  },
  {
    id: 'por-que-pwa',
    side: 'right',
    kicker: 'La Web como Plataforma Abierta',
    title: 'Una web que se comporta como app',
    body: (
      <>
        <div className="pillars">
          <div className="pillar">
            <span className="pillar-num">01</span>
            <div>
              <h3>Se instala</h3>
              <p>Manifest: ícono propio y pantalla completa, sin barra del navegador.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Funciona sin red</h3>
              <p>Service Worker: guarda la app y se actualiza sola, bajo HTTPS.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>Usa el dispositivo</h3>
              <p>Cámara, almacenamiento y sensores, con mejora progresiva.</p>
            </div>
          </div>
        </div>
        <p className="note">
          En la universidad: <b>una URL para corregir</b>, deploy en cada push, sin tiendas ni firmas.
        </p>
      </>
    ),
  },
  {
    id: 'cuando-expo',
    side: 'left',
    kicker: 'Si fuera un producto',
    title: '¿Cuándo conviene Expo?',
    body: (
      <>
        <div className="pillars">
          <div className="pillar">
            <span className="pillar-num">01</span>
            <div>
              <h3>Distribución</h3>
              <p>Compila, firma, sube a las tiendas y actualiza por aire (OTA).</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Mantenimiento</h3>
              <p>Cada SDK acompaña los cambios de iOS y Android.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>Rendimiento y hardware</h3>
              <p>Vistas nativas, hápticos, segundo plano y notificaciones en iPhone.</p>
            </div>
          </div>
        </div>
        <p className="note">
          En la PWA, los límites se resuelven con ingenio. En un producto, <b>ese ingenio es costo</b>.
        </p>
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
    title: 'Primero el teléfono, después la nube',
    body: (
      <>
        <ol>
          <li><b>Lee el teléfono:</b> Tesseract, gratis y sin internet.</li>
          <li><b>IA solo si duda:</b> confianza menor a <b>80</b>, siempre a través del Worker.</li>
          <li><b>La persona confirma:</b> nunca se guarda a ciegas.</li>
        </ol>
        <div className="metrics">
          <div className="metric"><strong>~490 / día</strong><span>lecturas gratis</span></div>
          <div className="metric"><strong>US$ 0,50</strong><span>tope mensual</span></div>
          <div className="metric"><strong>1,8 s</strong><span>respuesta de la IA</span></div>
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
      { label: 'Cámara guiada', text: 'Mide luz, reflejo, nitidez y quietud; dispara sola cuando todo está en verde.' },
      { label: 'Optimizar a WebP', text: 'Achica la foto en el teléfono antes de subirla: 64 → 21 KB.' },
      { label: 'OCR local (LSTM)', text: 'El teléfono lee el ticket sin internet y completa los campos.' },
      { label: 'IA si duda', text: 'Si la lectura duda, ayuda la IA; si falla la red, queda para revisar.' },
      { label: 'Cloudinary + Firestore', text: 'La imagen va a Cloudinary; Firestore guarda los datos y el enlace.' },
    ],
    body: <p className="note">↓ avanza el paso · app real en pantalla</p>,
  },
  {
    id: 'peticiones',
    side: 'left',
    kicker: 'Recorrido técnico · Red',
    title: 'Cómo viajan las peticiones',
    // Cada paso elige un flujo de src/scene/requestFlows.js; el diagrama isométrico 3D lo anima salto por salto.
    steps: [
      { label: 'Detectar ticket (IA)', text: 'Cuesta dinero: pasa por el Worker, que verifica quién pide y cuánto lleva gastado.' },
      { label: 'Guardar gasto', text: 'Sin servidor propio: la foto va directo a Cloudinary y el gasto aparece al instante.' },
      { label: 'Sin conexión', text: 'El gasto queda en el teléfono y la foto espera en una cola hasta volver internet.' },
      { label: 'Borrar comprobante', text: 'Necesita una clave secreta: la firma el Worker, nunca el navegador.' },
    ],
    body: <p className="note">↓ avanza el flujo · azul = pedido · celeste = respuesta · todo lo que llega al navegador es público</p>,
  },
  {
    id: 'arquitectura',
    side: 'right',
    kicker: 'Backend as a Service',
    title: 'Por qué Firebase y Cloudinary',
    body: (
      <>
        <div className="pillars">
          <div className="pillar">
            <span className="pillar-num">01</span>
            <div>
              <h3>Firebase</h3>
              <p>Base, tiempo real y modo sin conexión, sin escribir un servidor.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">02</span>
            <div>
              <h3>Cloudinary</h3>
              <p>Imágenes en un CDN, con miniaturas pedidas por URL.</p>
            </div>
          </div>
          <div className="pillar">
            <span className="pillar-num">03</span>
            <div>
              <h3>Un Worker mínimo</h3>
              <p>Solo lo que necesita un secreto o cuesta dinero.</p>
            </div>
          </div>
        </div>
        <p className="note">
          Ideal para un proyecto cerrado: gratis y sin servidores. El límite: <b>costo por lectura</b> y dependencia del proveedor.
        </p>
      </>
    ),
  },
  {
    id: 'escalar',
    side: 'left',
    kicker: 'Si tuviera que crecer',
    title: 'Cómo escalaría',
    body: (
      <>
        <div className="versus-head">
          <span className="versus-pill pwa">Hoy (BaaS)</span>
          <span className="versus-pill native">A escala (AWS · Cloudflare)</span>
        </div>
        <div className="versus-grid">
          <div className="versus-row">
            <span className="versus-topic">Datos</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Firestore (documentos)</div>
              <div className="versus-cell native">PostgreSQL gestionado: relaciones, índices, backups</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Sesiones</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Usuario anónimo de Firebase</div>
              <div className="versus-cell native">Login + sesión en servidor con cookie segura</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Imágenes</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">Cloudinary</div>
              <div className="versus-cell native">S3 o R2 con enlaces firmados + CDN</div>
            </div>
          </div>
          <div className="versus-row">
            <span className="versus-topic">Backend</span>
            <div className="versus-cols">
              <div className="versus-cell pwa">2 rutas en un Worker</div>
              <div className="versus-cell native">API propia + colas para OCR e IA</div>
            </div>
          </div>
        </div>
        <p className="note">Más trabajo y costo fijo, pero el costo crece predecible y los datos son nuestros.</p>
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
        Confirmar sin mirar la pantalla · un único punto decide cómo vibrar · en iPhone se deshabilita con aviso.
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
          «No hay una tecnología superior: para gestión de datos en la universidad, la PWA; para un producto, Expo e infraestructura propia.»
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

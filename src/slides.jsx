// Contenido de cada diapositiva. `side` indica dónde va el texto: el teléfono ocupa el otro lado.
export const SLIDES = [
  {
    id: 'portada',
    side: 'left',
    kicker: 'Programación III · Sprints 1 a 4',
    title: 'ExpenseTracker',
    body: <p>Una PWA que registra gastos, escanea tickets y confirma con vibración.</p>,
  },
  {
    id: 'que-es',
    side: 'right',
    kicker: 'Qué hace',
    title: 'Del ticket al gasto, sin tipear',
    body: (
      <ul>
        <li>Context + Firestore en tiempo real</li>
        <li>Alta sin conexión con cola de sincronización</li>
        <li>Cámara guiada que mide nitidez y luz</li>
        <li>Comprobantes WebP en Cloudinary</li>
        <li>Vibration API en cada acción</li>
      </ul>
    ),
  },
  {
    id: 'react-vs-rn',
    side: 'left',
    kicker: 'Mismo React, dos destinos',
    title: 'React vs React Native',
    body: (
      <table className="compare">
        <thead>
          <tr><th>React (PWA)</th><th>React Native</th></tr>
        </thead>
        <tbody>
          <tr><td>&lt;div&gt;</td><td>&lt;View&gt;</td></tr>
          <tr><td>&lt;p&gt;, &lt;span&gt;</td><td>&lt;Text&gt;</td></tr>
          <tr><td>onClick</td><td>onPress</td></tr>
          <tr><td>CSS</td><td>StyleSheet</td></tr>
          <tr><td>&lt;input capture&gt;</td><td>expo-image-picker</td></tr>
          <tr><td>Vite + navegador</td><td>Metro + Expo Go</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    id: 'red-neuronal',
    side: 'left',
    kicker: 'Cómo lee el ticket',
    title: 'Una red neuronal en el teléfono',
    body: (
      <ol>
        <li>Tesseract.js corre una red <b>LSTM</b> en el navegador</li>
        <li>Lee cada renglón como una secuencia de píxeles</li>
        <li>Devuelve texto y una confianza de 0 a 100</li>
        <li>Si la confianza baja de <b>80</b>, el Worker consulta un modelo de IA</li>
      </ol>
    ),
  },
  {
    id: 'flujo',
    side: 'left',
    kicker: 'Paso a paso',
    title: 'Escanear un comprobante',
    steps: ['Cámara guiada', 'Optimizar a WebP', 'OCR local', 'IA si duda', 'Cloudinary + Firestore'],
    body: <p className="note">Acá entra el clip de HyperFrames con la transición de cada paso.</p>,
  },
  {
    id: 'cierre',
    side: 'left',
    kicker: 'Gracias',
    title: '¿Preguntas?',
    body: <p>expense-tracker-pwa-stp4.nicotrib699.workers.dev</p>,
  },
];

// Guion oral y respaldo teórico por diapositiva, sincronizado con src/slides.jsx y SPEECH.md.
export const SLIDE_IDS = [
  'portada',
  'evolucion',
  'react-vs-rn',
  'por-que-pwa',
  'camara-permisos',
  'red-neuronal',
  'flujo',
  'peticiones',
  'arquitectura',
  'vibracion',
  'cierre',
];

export const SPEECH = {
  portada: {
    title: 'ExpenseTracker — Portada',
    durationSec: 40,
    theory: [
      'Introducción al Desarrollo Móvil',
      'Evolución incremental en 4 sprints',
    ],
    speech:
      'Hola. Hoy presentamos ExpenseTracker, el proyecto que construimos durante los cuatro sprints de Programación III en la UNViMe. Arrancó como una app de registro de gastos en pesos argentinos y evolucionó a lo largo de 53 commits y 76 pruebas automatizadas hasta convertirse en una Progressive Web App desplegada en Cloudflare Workers, con cámara guiada, lectura de tickets por OCR e inteligencia artificial, comprobantes en Cloudinary y respuesta háptica con Vibration API.',
    cue: 'Dejar que el teléfono gire a la portada con el video de la PWA corriendo en pantalla.',
  },
  evolucion: {
    title: 'De prototipo a PWA completa (STP1 → STP4)',
    durationSec: 55,
    theory: [
      'Familias móviles: Cross-platform vs PWA',
      'Costo de mantener dos bases de código',
    ],
    speech:
      'El recorrido resume las decisiones del cuatrimestre. En el Sprint 1 partimos con Expo y React Native (13 commits) sobre datos en memoria. En el Sprint 2 sumamos la PWA en React y Vite con D1 y Cache API, logrando 100 en Accesibilidad y Best Practices en Lighthouse. En el Sprint 3 unificamos ambas apps bajo un mismo Context y Cloud Firestore en tiempo real con caché en IndexedDB. Ya en el Sprint 4, la consigna pedía elegir un proyecto: nos quedamos con la PWA y retiramos Expo (-13.918 líneas) porque la teoría advierte que mantener dos bases sin trabajo nuevo en una de ellas multiplica el costo sin aportar valor.',
    cue: 'Señalar los saltos STP1 → STP4 mientras el teléfono cruza al lado izquierdo.',
  },
  'react-vs-rn': {
    title: 'React PWA vs React Native',
    durationSec: 60,
    theory: [
      'Learn once, write anywhere',
      'Distribución: URL + Service Worker vs Tiendas / Expo Go',
      'Hardware y alcance según el tipo de aplicación',
    ],
    speech:
      'Acá comparamos qué podés hacer en la práctica con cada camino, sin entrar en código. A la izquierda está nuestra PWA corriendo dentro del navegador móvil: entrás por una URL HTTPS, se instala sin pasar por tiendas y cada cambio llega al instante, corriendo en celular y escritorio con una sola base. A la derecha, React Native corre fuera del navegador como app nativa del sistema: te da acceso total al hardware en iOS y Android —hápticos ricos, Bluetooth, NFC o tareas pesadas en segundo plano—, a cambio de compilar binarios y pasar por App Store o Play Store. Con el mismo conocimiento de React elegimos la PWA porque distribuir por URL y controlar la cámara pesó más que los hápticos en iPhone.',
    cue: 'Señalar primero la barra URL del teléfono izquierdo (PWA) y luego la app nativa sin navegador del teléfono derecho.',
  },
  'por-que-pwa': {
    title: 'Los 3 pilares de la PWA',
    durationSec: 55,
    theory: [
      'La Web como Plataforma Abierta',
      'Ciclo del Service Worker (register → install → activate)',
      'Mejora progresiva (progressive enhancement)',
    ],
    speech:
      'Elegimos la PWA para el Sprint 4 apoyándonos en los tres pilares de La Web como Plataforma Abierta. Primero, el Web App Manifest permite instalarla en modo standalone sin pasar por tiendas ni revisiones. Segundo, el Service Worker bajo HTTPS hace de proxy offline-first; incluso configuramos registerType en "prompt" con applyWhenIdle() para evitar que una actualización automática recargue la app mientras la persona está fotografiando un ticket. Tercero, las APIs web estándar con mejora progresiva: si un navegador como Safari iOS no soporta vibración, la app degrada elegante y sigue siendo 100% útil.',
    cue: 'Remarcar que el despliegue continuo vía Workers Builds publica cada push al instante.',
  },
  'camara-permisos': {
    title: 'Cámara guiada y permisos',
    durationSec: 55,
    theory: [
      '¿Solo una foto o controlar la captura? (getUserMedia vs input capture)',
      'Ciclo de vida del permiso: just-in-time y Pre-Permission Dialog',
      'Degradación elegante y optimización en canvas',
    ],
    speech:
      'En Cámara y Captura Multimedia la teoría plantea una pregunta clave: ¿alcanza con delegar la foto al sistema o necesitamos controlar el proceso? Como queríamos leer el ticket con OCR, no nos servía una foto borrosa o con reflejo: usamos getUserMedia() dentro de la app. Respetamos el ciclo de vida del permiso pidiéndolo just-in-time al tocar "Escanear ticket", mostrando antes un Pre-Permission Dialog propio y dejando cámara del sistema, galería y carga manual como degradación elegante si se deniega. Cada 200 milisegundos analizamos brillo (≥ 75), reflejo (≤ 12 %), nitidez por varianza del laplaciano (≥ 150) y quietud (≤ 14); tras 0,9 segundos estables dispara sola.',
    cue: 'Recorrer las 3 pestañas de código real (imageQuality.js, useFrameAnalysis.js y useCamera.js) mientras el teléfono de la escena POV muestra la grabación real de la cámara.',
  },
  'red-neuronal': {
    title: 'OCR local y respaldo con IA',
    durationSec: 60,
    theory: [
      'Procesamiento en el cliente (Tesseract LSTM offline)',
      'Arquitectura en capas para secretos y costos',
      'Calibración y degradación elegante de red',
    ],
    speech:
      'Para leer el comprobante combinamos procesamiento local y nube. Primero corre Tesseract.js en español directamente en el teléfono, usando una red neuronal LSTM que recorre cada renglón como secuencia de píxeles tras binarizar con umbral adaptativo de Bradley: es gratis y anda sin internet. Si la confianza es menor a 80 o falta el total, recién ahí el Worker consulta Workers AI (clairic-flash). En las mediciones reales del 28 de noviembre, al unificar los campos en "total + objeto" bajamos el consumo de 39,2 a 20,4 neuronas por lectura (unas 490 lecturas gratis por día), con un corte de 10 segundos y tope de US$ 0,50 mensual.',
    cue: 'Señalar la red neuronal 3D flotando sobre el teléfono acostado.',
  },
  flujo: {
    title: 'Escanear un comprobante (Paso a paso)',
    durationSec: 120,
    theory: [
      'Pipeline completo de captura, compresión, inferencia y persistencia',
      'Separación de responsabilidades entre CDN y base documental',
    ],
    speech:
      'Acá vemos en la pantalla del teléfono los cinco pasos reales del escáner, grabados sobre la PWA con HyperFrames. Vamos recorriendo uno por uno con la flecha derecha.',
    cue: 'Usar → para recorrer los 5 pasos dentro de esta diapositiva antes de pasar a Peticiones.',
    stepSpeeches: [
      {
        label: '1 · Cámara guiada',
        durationSec: 24,
        speech:
          'Paso 1: Cámara guiada. Al abrir el escáner, useFrameAnalysis evalúa el video cada 200 ms: luz, reflejos, nitidez laplaciana y movimiento. Cuando los cuatro indicadores pasan el umbral durante 0,9 segundos seguidos, el obturador dispara solo y recorta únicamente el área del ticket (389 × 740 px en la captura de prueba).',
        cue: 'Esperar a ver los tildes verdes y el flash de captura en el clip 01.',
      },
      {
        label: '2 · Optimizar a WebP',
        durationSec: 22,
        speech:
          'Paso 2: Optimización local antes de subir. Sin librerías externas, redibujamos en un <canvas> a un máximo de 1200 px de ancho y exportamos con canvas.toBlob en WebP calidad 0,6 (con fallback a JPEG en Safari). En la toma real bajamos de 64 KB a 21 KB (−67 %), y en la prueba de producción de 128 KB a 18 KB.',
        cue: 'Mostrar cómo la barra baja de 64 KB a 21 KB en el clip 02.',
      },
      {
        label: '3 · OCR local (LSTM)',
        durationSec: 24,
        speech:
          'Paso 3: OCR local. La foto pasa a escala de grises y umbral adaptativo de Bradley para borrar sombras. Tesseract.js con su red LSTM lee renglón por renglón en el navegador, gratis y sin red. En un ticket nítido alcanza 90 sobre 100 de confianza y completa comercio, monto y categoría automáticamente.',
        cue: 'Dejar correr la línea de escaneo sobre los 20 renglones detectados en el clip 03.',
      },
      {
        label: '4 · IA si duda',
        durationSec: 25,
        speech:
          'Paso 4: Respaldo con IA si duda. Cuando probamos un ticket gastado desde galería, Tesseract dio 67 de confianza (por debajo de 80). Entonces la PWA envía el JPEG con token anónimo RS256 al Worker, que valida 10 lecturas por minuto y el tope de US$ 0,50 antes de consultar el modelo de visión. Si no hay sesión o vence el timeout, degrada mostrando la lectura local marcada como REVISAR: la persona siempre confirma.',
        cue: 'Destacar la tarjeta "Nunca se guarda a ciegas" en el clip 04.',
      },
      {
        label: '5 · Cloudinary + Firestore',
        durationSec: 25,
        speech:
          'Paso 5: Almacenamiento desacoplado. Como las bases documentales tienen un límite de 1 MiB por documento y no están pensadas para binarios, el WebP sube a Cloudinary vía FormData con un Upload Preset unsigned, y Firestore guarda únicamente los datos del gasto junto a la secure_url. Luego la UI pide miniaturas 144×144 en WebP de apenas 1,5 KB para el listado.',
        cue: 'Mostrar el documento JSON real de Firestore y avanzar a Peticiones.',
      },
    ],
  },
  peticiones: {
    title: 'Cómo viajan las peticiones (diagrama isométrico)',
    durationSec: 110,
    theory: [
      'Cliente, borde y nube: qué corre en cada capa y por qué',
      'Latency compensation y offline-first (caché de Firestore + cola en IndexedDB)',
      'Secretos solo en el servidor: la firma y el token se validan en el Worker',
    ],
    speech:
      'Esta diapositiva muestra la red por dentro. El diagrama tiene tres zonas: el teléfono, donde corren la PWA, Tesseract y IndexedDB; el borde de Cloudflare, donde está nuestro Worker y Workers AI; y la nube, con Firebase y Cloudinary. El teléfono de la izquierda es el origen de cada pedido. En azul viaja el pedido y en celeste vuelve la respuesta. Vamos a recorrer cuatro flujos con la flecha derecha.',
    cue: 'Usar → para recorrer los 4 flujos; dejar que el paquete complete al menos una vuelta en cada uno.',
    stepSpeeches: [
      {
        label: '1 · Detectar ticket (IA)',
        durationSec: 32,
        speech:
          'Primer flujo, detectar un ticket. La foto ya optimizada a WebP de 1200 píxeles se lee primero en el propio teléfono con Tesseract: cero red y cero costo. Si la confianza baja de 80 —en el ticket gastado dio 67— la PWA hace un POST a /api/receipts/read con un JPEG de 720p, como máximo 1 MiB, y el ID token anónimo de Firebase. El Worker hace cuatro cosas en orden y corta en la primera que falla: verifica la firma RS256 del token contra las claves públicas de Google, valida el tamaño de la imagen, reserva cuota en Firestore —10 lecturas por minuto y tope de US$ 0,50 al mes— y recién ahí llama a clairic-flash con un corte de 10 segundos. En la medición real respondió en 1,8 segundos con 1.725 tokens. La PWA valida los campos y la persona siempre confirma.',
        cue: 'Señalar el salto Worker → Firebase: ahí se frena cualquier abuso antes de gastar en IA.',
      },
      {
        label: '2 · Guardar gasto',
        durationSec: 26,
        speech:
          'Segundo flujo, guardar. La foto no pasa por nuestro servidor: va directo del teléfono a Cloudinary con un Upload Preset unsigned, unos 18 KB en WebP, y vuelve la secure_url. Después setDoc genera el id en el cliente y escribe primero en la caché de IndexedDB; por eso onSnapshot pinta el gasto al instante, antes de que Firestore confirme. Es latency compensation: la interfaz no espera a la red.',
        cue: 'Marcar que el Worker no participa: el binario va al CDN y Firestore solo guarda datos.',
      },
      {
        label: '3 · Sin conexión',
        durationSec: 24,
        speech:
          'Tercer flujo, sin conexión. Si no hay red, el gasto igual se guarda en la caché local de Firestore y el Blob de la foto queda en nuestra cola de IndexedDB, que sobrevive aunque se cierre la PWA. Cuando el navegador dispara el evento online, la cola sube la foto a Cloudinary y completa receiptUrl con updateDoc. Reintenta hasta 8 veces y frena si el error es de conexión, para no gastar intentos.',
        cue: 'Señalar IndexedDB como punto de espera entre el teléfono y la nube.',
      },
      {
        label: '4 · Borrar comprobante',
        durationSec: 26,
        speech:
          'Cuarto flujo, borrar. Eliminar el gasto es un deleteDoc, pero borrar la imagen en Cloudinary exige el API Secret, y ese secreto nunca puede llegar al navegador. Por eso la PWA llama a /api/receipts/delete y firma el Worker con SHA-1. Antes consulta Firestore con limit 1: si algún gasto todavía usa esa URL responde 409 y no borra nada. Solo se eliminan comprobantes huérfanos.',
        cue: 'Cerrar con la idea: lo que necesita secretos vive en el Worker; lo demás va directo del cliente.',
      },
    ],
  },
  arquitectura: {
    title: 'Capas limpias y borde seguro',
    durationSec: 55,
    theory: [
      'Separación de capas: Pantallas → Hooks/Context → Servicios',
      'Offline-first con IndexedDB + cola de subida',
      'Secretos en el borde y lección VITE_*',
    ],
    speech:
      'En arquitectura respetamos tres capas estrictas: ninguna pantalla llama directo a Firebase, Cloudinary o navigator.vibrate; todo pasa por hooks, el ExpensesContext y servicios aislados. Para lograr offline-first completo, Firestore cachea los documentos en IndexedDB y nuestra receiptQueue guarda ahí mismo los Blobs pendientes con hasta 8 reintentos al evento online. Además, el Worker firma en el servidor el borrado SHA-1 en Cloudinary verificando antes con Firestore que el comprobante sea huérfano (409 si sigue en uso). Y aprendimos en carne propia con el incidente del 28 de noviembre que toda variable VITE_ se incrusta en el bundle público: hoy los secretos viven solo en el Worker.',
    cue: 'Señalar los 3 bloques mientras el teléfono vuelve al lado izquierdo.',
  },
  vibracion: {
    title: 'Vibration API en cada acción',
    durationSec: 50,
    theory: [
      'Vibration API (navigator.vibrate) y duración/ritmo',
      'Delegación de eventos (un listener + data-vibration)',
      'Mejora progresiva en iOS/Safari vs Android/Chrome',
    ],
    speech:
      'Como sensor del Sprint 4 elegimos la Vibration API para confirmar acciones sin depender de mirar la pantalla. Implementamos 14 variaciones en uso más 6 de laboratorio en Ajustes, controladas por un único listener global en el layout que lee el atributo data-vibration de cada botón. Al tocar cualquiera de estos patrones acá en pantalla, ven al teléfono 3D vibrar exactamente con el ritmo real en milisegundos —como Guardado [100], Eliminado [80, 80, 80] o Error [60, 40, 60, 40, 60]—. Como Safari iOS no implementa navigator.vibrate, aplicamos mejora progresiva deshabilitando el interruptor con aviso explicativo.',
    cue: 'Hacer clic en "Eliminado" y "Error" para demostrar el pulso en el teléfono 3D y la onda SVG.',
  },
  cierre: {
    title: 'Conclusión y cierre',
    durationSec: 35,
    theory: [
      'Criterio de selección tecnológica según requisitos del problema',
    ],
    speech:
      'Para cerrar, la conclusión que coincide exactamente con la teoría de la cátedra: no existe una tecnología móvil superior en todo, sino una que encaja mejor con los requisitos. Para ExpenseTracker —una app de gestión de datos donde distribuir por URL sin tiendas y controlar la cámara con getUserMedia() pesó más que el soporte háptico en iOS—, la PWA fue la decisión más sólida. Pueden escanear el QR para probarla en vivo en Cloudflare Workers. Muchas gracias, quedamos abiertos a preguntas.',
    cue: 'Mantener el QR visible durante la ronda de preguntas.',
  },
};

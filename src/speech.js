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
    durationSec: 35,
    theory: [
      'Introducción al Desarrollo Móvil',
      'Evolución incremental en 4 sprints',
    ],
    speech:
      'Hola. Hoy presentamos ExpenseTracker, el proyecto que construimos durante los cuatro sprints de Programación III en la UNViMe. Arrancó como una app simple para anotar gastos en pesos argentinos y, a lo largo de 53 commits y 76 tests unitarios, evolucionó en una PWA desplegada en Cloudflare Workers con cámara guiada, OCR con respaldo de IA, comprobantes en Cloudinary y respuesta háptica.',
    cue: 'Dejar que el teléfono gire a la portada con el video de la PWA corriendo en pantalla.',
  },
  evolucion: {
    title: 'De prototipo a PWA completa (STP1 → STP4)',
    durationSec: 50,
    theory: [
      'Familias móviles: Cross-platform vs PWA',
      'Costo de mantener dos bases de código',
    ],
    speech:
      'Este recorrido resume nuestras decisiones del cuatrimestre. En el Sprint 1 arrancamos con Expo y React Native en 13 commits con datos en memoria. En el Sprint 2 sumamos la PWA con React, Vite, D1 y Cache API, logrando 100 en Accesibilidad y Best Practices en Lighthouse. En el Sprint 3 unificamos ambas apps bajo el mismo Context y Firestore en tiempo real con caché en IndexedDB. Y en el Sprint 4 elegimos la PWA y retiramos Expo —13.918 líneas menos— porque sostener dos bases sin trabajo nuevo en una de ellas multiplica el costo sin sumar valor.',
    cue: 'Señalar los saltos STP1 → STP4 mientras el teléfono cruza al lado izquierdo.',
  },
  'react-vs-rn': {
    title: 'React PWA vs React Native',
    durationSec: 55,
    theory: [
      'Learn once, write anywhere',
      'Distribución: URL + Service Worker vs Tiendas / Expo Go',
      'Hardware y alcance según el tipo de aplicación',
    ],
    speech:
      'Acá comparamos qué podés hacer en la práctica con cada enfoque. A la izquierda está nuestra PWA dentro del navegador móvil: entrás por una URL HTTPS, se instala al instante sin pasar por tiendas y corre en celular y escritorio con una sola base. A la derecha, React Native corre como app nativa del sistema y te abre acceso total al hardware en iOS y Android —hápticos ricos, Bluetooth, NFC o tareas pesadas en segundo plano—, a cambio de compilar binarios y pasar por App Store o Play Store. Con el mismo conocimiento de React elegimos la PWA porque distribuir por URL y controlar la cámara pesó más que los hápticos en iPhone.',
    cue: 'Señalar primero la barra URL del teléfono izquierdo (PWA) y luego la app nativa sin navegador del teléfono derecho.',
  },
  'por-que-pwa': {
    title: 'Los 3 pilares de la PWA',
    durationSec: 50,
    theory: [
      'La Web como Plataforma Abierta',
      'Ciclo del Service Worker (register → install → activate)',
      'Mejora progresiva (progressive enhancement)',
    ],
    speech:
      'Sostuvimos la PWA en los tres pilares de La Web como Plataforma Abierta. Primero, el Web App Manifest con íconos 192 y 512 maskable permite instalarla en modo standalone directo desde una URL. Segundo, el Service Worker bajo HTTPS sigue el ciclo register, install y activate como proxy offline-first; lo configuramos en modo "prompt" con applyWhenIdle() para que nunca recargue la app mientras alguien saca una foto. Tercero, las APIs web con mejora progresiva: si un navegador como Safari en iOS no soporta vibración, la app degrada sin romperse.',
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
      'En Cámara y Captura Multimedia la teoría pregunta si alcanza con delegar la foto al sistema o si conviene controlar la captura. Como necesitábamos leer tickets con OCR, una foto borrosa o con reflejo no servía: usamos getUserMedia() dentro de la app. Pedimos el permiso just-in-time al tocar "Escanear ticket", pasando antes por un Pre-Permission Dialog propio y dejando cámara del sistema, galería y carga manual como respaldo si lo deniegan. Cada 200 ms medimos brillo ≥ 75, reflejo ≤ 12 %, nitidez por varianza del laplaciano ≥ 150 y quietud ≤ 14; con 0,9 segundos estables dispara sola.',
    cue: 'Recorrer las 3 pestañas de código real (imageQuality.js, useFrameAnalysis.js y useCamera.js) mientras el teléfono de la escena POV muestra la grabación real de la cámara.',
  },
  'red-neuronal': {
    title: 'OCR local y respaldo con IA',
    durationSec: 55,
    theory: [
      'Procesamiento en el cliente (Tesseract LSTM offline)',
      'Arquitectura en capas para secretos y costos',
      'Calibración y degradación elegante de red',
    ],
    speech:
      'Para leer el comprobante combinamos procesamiento local y nube. Primero corre Tesseract.js en español directo en el teléfono, con una red LSTM que recorre cada renglón tras binarizar con umbral adaptativo de Bradley: es gratis y anda sin red. Solo si la confianza baja de 80 o falta el total, el Worker consulta Workers AI con el modelo clairic-flash. En nuestra medición real del 28 de noviembre sobre un ticket D AMORE de $ 11.700, al agrupar los campos en dos pasadas bajamos de 39,2 a 20,4 neuronas por ticket —unas 490 lecturas gratis por día—, con corte a los 10 segundos y tope de US$ 0,50 mensual.',
    cue: 'Señalar la red neuronal 3D flotando sobre el teléfono acostado.',
  },
  flujo: {
    title: 'Escanear un comprobante (Paso a paso)',
    durationSec: 105,
    theory: [
      'Pipeline completo de captura, compresión, inferencia y persistencia',
      'Separación de responsabilidades entre CDN y base documental',
    ],
    speech:
      'Acá vemos en la pantalla del teléfono la experiencia real del escáner en cinco pasos grabados con HyperFrames. Vamos recorriéndolos con la flecha derecha.',
    cue: 'Usar → para recorrer los 5 pasos dentro de esta diapositiva antes de pasar a Peticiones.',
    stepSpeeches: [
      {
        label: '1 · Cámara guiada',
        durationSec: 21,
        speech:
          'Paso 1, cámara guiada. Al abrir el escáner, useFrameAnalysis evalúa luz, reflejos, nitidez laplaciana y movimiento cada 200 milisegundos. Cuando los cuatro indicadores pasan a verde durante 0,9 segundos seguidos, dispara solo y recorta únicamente el área del ticket, 389 por 740 píxeles en la prueba.',
        cue: 'Esperar a ver los tildes verdes y el flash de captura en el clip 01.',
      },
      {
        label: '2 · Optimizar a WebP',
        durationSec: 20,
        speech:
          'Paso 2, optimización local antes de subir. Sin librerías externas, redibujamos en un canvas hasta 1200 píxeles de ancho y exportamos a WebP calidad 0,6, con respaldo JPEG en Safari. En la demo bajamos de 64 KB a 21 KB —un 67 % menos— y en producción llegamos de 128 KB a 18 KB.',
        cue: 'Mostrar cómo la barra baja de 64 KB a 21 KB en el clip 02.',
      },
      {
        label: '3 · OCR local (LSTM)',
        durationSec: 21,
        speech:
          'Paso 3, OCR local. La foto pasa a escala de grises y umbral adaptativo de Bradley para limpiar sombras. Tesseract.js lee renglón por renglón en el navegador, gratis y sin conexión: en un ticket nítido logra 90 sobre 100 de confianza y completa comercio, total y categoría.',
        cue: 'Dejar correr la línea de escaneo sobre los 20 renglones detectados en el clip 03.',
      },
      {
        label: '4 · IA si duda',
        durationSec: 22,
        speech:
          'Paso 4, respaldo con IA si duda. En un ticket gastado desde galería, Tesseract dio 67 de confianza, por debajo del umbral de 80. Ahí entra la IA de respaldo; y si falla la red o vence el tiempo, degrada mostrando la lectura local marcada como REVISAR. Nunca guardamos a ciegas: la persona siempre confirma.',
        cue: 'Destacar la tarjeta "Nunca se guarda a ciegas" en el clip 04.',
      },
      {
        label: '5 · Cloudinary + Firestore',
        durationSec: 21,
        speech:
          'Paso 5, almacenamiento desacoplado. Como Firestore tiene límite de 1 MiB y no está pensado para binarios, el WebP va a Cloudinary y Firestore guarda solo los datos y la URL en tiempo real. Después el listado pide miniaturas 144 por 144 en WebP de apenas 1,5 KB.',
        cue: 'Mostrar el documento JSON real de Firestore y avanzar a Peticiones.',
      },
    ],
  },
  peticiones: {
    title: 'Cómo viajan las peticiones (diagrama isométrico)',
    durationSec: 100,
    theory: [
      'Cliente, borde y nube: qué corre en cada capa y por qué',
      'Latency compensation y offline-first (caché de Firestore + cola en IndexedDB)',
      'Secretos solo en el servidor: la firma y el token se validan en el Worker',
    ],
    speech:
      'Ahora vemos la red por dentro. El diagrama tiene tres zonas: el teléfono con la PWA, Tesseract e IndexedDB; el borde de Cloudflare con nuestro Worker y Workers AI; y la nube con Firebase y Cloudinary. En azul viaja cada pedido y en celeste vuelve la respuesta. Recorramos los cuatro flujos.',
    cue: 'Usar → para recorrer los 4 flujos; dejar que el paquete complete al menos una vuelta en cada uno.',
    stepSpeeches: [
      {
        label: '1 · Detectar ticket (IA)',
        durationSec: 28,
        speech:
          'Flujo 1, detectar ticket. Si el OCR local duda por debajo de 80, la PWA hace un POST a /api/receipts/read con un JPEG 720p de hasta 1 MiB y el ID token anónimo de Firebase. El Worker corta en el primer control que falla: verifica la firma RS256, valida la imagen, reserva cuota en Firestore —10 por minuto y tope de US$ 0,50 mensual— y recién ahí llama a clairic-flash con corte de 10 segundos. En la medición real respondió en 1,8 segundos con 1.725 tokens.',
        cue: 'Señalar el salto Worker → Firebase: ahí se frena cualquier abuso antes de gastar en IA.',
      },
      {
        label: '2 · Guardar gasto',
        durationSec: 24,
        speech:
          'Flujo 2, guardar gasto. Acá el binario no pasa por el Worker: sube directo del teléfono a Cloudinary con un Upload Preset unsigned (~18 KB) y devuelve la secure_url. Después setDoc genera el id en el cliente y escribe primero en la caché local de IndexedDB, así que onSnapshot pinta el gasto al instante antes de confirmar con el servidor: eso es latency compensation.',
        cue: 'Marcar que el Worker no participa: el binario va al CDN y Firestore solo guarda datos.',
      },
      {
        label: '3 · Sin conexión',
        durationSec: 24,
        speech:
          'Flujo 3, sin conexión. Si se corta internet, el gasto igual queda en la caché de Firestore y el Blob de la foto espera en nuestra cola persistente de IndexedDB, aunque se cierre la app. Cuando vuelve el evento online, la cola sube la foto a Cloudinary y completa receiptUrl con updateDoc: reintenta hasta 8 veces y frena sin gastar intentos si falla la red.',
        cue: 'Señalar IndexedDB como punto de espera entre el teléfono y la nube.',
      },
      {
        label: '4 · Borrar comprobante',
        durationSec: 24,
        speech:
          'Flujo 4, borrar comprobante. Eliminar el gasto es un deleteDoc, pero borrar la imagen en Cloudinary pide el API Secret y ese dato nunca puede llegar al navegador. Por eso la PWA llama a /api/receipts/delete: el Worker consulta Firestore con limit 1, devuelve 409 si algún gasto todavía usa la URL y, solo si quedó huérfana, firma el borrado con SHA-1.',
        cue: 'Cerrar con la idea: lo que necesita secretos vive en el Worker; lo demás va directo del cliente.',
      },
    ],
  },
  arquitectura: {
    title: 'Capas limpias y borde seguro',
    durationSec: 45,
    theory: [
      'Separación de capas: Pantallas → Hooks/Context → Servicios',
      'Offline-first con IndexedDB + cola de subida',
      'Secretos en el borde y lección VITE_*',
    ],
    speech:
      'Para ordenar todo ese tráfico aplicamos tres capas estrictas: ninguna pantalla habla directo con Firebase, Cloudinary o navigator.vibrate; todo pasa por hooks, el ExpensesContext y servicios aislados. Eso nos permitió sostener el esquema offline-first doble —documentos cacheados y cola persistente de fotos— sin ensuciar la interfaz. Y en el borde aplicamos una lección real del incidente del 28 de noviembre: cualquier variable VITE_ se incrusta en el bundle público, así que hoy cuotas, validaciones y secretos viven únicamente en el Worker.',
    cue: 'Señalar los 3 bloques mientras el teléfono vuelve al lado izquierdo.',
  },
  vibracion: {
    title: 'Vibration API en cada acción',
    durationSec: 45,
    theory: [
      'Vibration API (navigator.vibrate) y duración/ritmo',
      'Delegación de eventos (un listener + data-vibration)',
      'Mejora progresiva en iOS/Safari vs Android/Chrome',
    ],
    speech:
      'Como sensor del Sprint 4 elegimos la Vibration API para confirmar acciones sin mirar la pantalla. Implementamos 14 variaciones en uso más 6 de laboratorio en Ajustes, controladas por un único listener global que lee data-vibration en cada botón. Al tocar un patrón acá, ven al teléfono 3D vibrar con el ritmo real en milisegundos —como Guardado [100], Eliminado [80, 80, 80] o Error [60, 40, 60, 40, 60]—. Como Safari iOS no implementa navigator.vibrate, el interruptor se deshabilita con aviso explicativo.',
    cue: 'Hacer clic en "Eliminado" y "Error" para demostrar el pulso en el teléfono 3D y la onda SVG.',
  },
  cierre: {
    title: 'Conclusión y cierre',
    durationSec: 30,
    theory: [
      'Criterio de selección tecnológica según requisitos del problema',
    ],
    speech:
      'Para cerrar, volvemos a la idea central de la cátedra: no hay una tecnología móvil superior en todo, sino una que encaja mejor con el problema. Para ExpenseTracker, distribuir por URL sin tiendas y controlar la cámara con getUserMedia() definió que la PWA fuera la decisión más sólida. Pueden escanear el QR para probarla en vivo en Cloudflare Workers. Muchas gracias, quedamos abiertos a preguntas.',
    cue: 'Mantener el QR visible durante la ronda de preguntas.',
  },
};

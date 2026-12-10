// Guion oral y respaldo teórico por diapositiva, sincronizado con src/slides.jsx y SPEECH.md.
// El guion cuenta el porqué de cada decisión; los datos técnicos finos quedan en SPEECH.md («Respaldo técnico»).
export const SLIDE_IDS = [
  'portada',
  'evolucion',
  'herramientas',
  'react-vs-rn',
  'por-que-pwa',
  'cuando-expo',
  'camara-permisos',
  'red-neuronal',
  'flujo',
  'peticiones',
  'arquitectura',
  'escalar',
  'vibracion',
  'cierre',
];

export const SPEECH = {
  portada: {
    title: 'El desafío — ExpenseTracker',
    durationSec: 40,
    theory: [
      'Introducción al Desarrollo Móvil',
      'Apps de gestión de datos: el caso que la cátedra usa para comparar plataformas',
    ],
    speech:
      'Hola. Hoy presentamos ExpenseTracker, el proyecto de Programación III. El desafío es simple a propósito: una app para anotar gastos. Es un problema que todos conocen, así que nadie tiene que aprender el dominio y toda la atención va a la tecnología. Y es un problema que crece solo: primero una lista, después guardar los datos, después sincronizarlos en la nube y, al final, sacarle una foto al ticket. Cada uno de esos pasos es un tema de la materia. Además, la cátedra señala a las apps de gestión de datos como el terreno donde más se discute qué plataforma conviene. Eso es lo que vamos a contar: no solo qué hicimos, sino por qué.',
    cue: 'Dejar que el teléfono gire a la portada con el video de la PWA corriendo en pantalla.',
  },
  evolucion: {
    title: 'Sprints y curva de aprendizaje (STP1 → STP4)',
    durationSec: 60,
    theory: [
      'Trabajo iterativo: incremento funcional y publicado en cada sprint',
      'Historias de usuario con criterios de aceptación',
      'Comparar tecnologías, no declarar una ganadora (consigna STP2)',
    ],
    speech:
      '¿Por qué en sprints? Porque cada sprint termina con algo que funciona y se publica: una rama, una URL y un informe. Eso nos hizo trabajar como en un proyecto real: historias de usuario con criterios de aceptación, entregar, recibir correcciones y ajustar en el siguiente. Si algo salía mal, perdíamos un sprint, no el cuatrimestre. Y el orden de las tecnologías es una curva de aprendizaje pensada. En el Sprint 1, React Native con Expo: componentes y navegación, viendo la app en el celular sin compilar nada. En el Sprint 2, la misma app en React con Vite como PWA: al rehacerla, las diferencias entre plataformas aparecen solas. En el Sprint 3, estado y datos con Context y Firestore, en las dos. Y en el Sprint 4, el dispositivo: cámara, nube y un sensor, pero en un solo proyecto. Recién ahí elegimos, y elegimos con la evidencia de tres sprints.',
    cue: 'Señalar cada fila STP1 → STP4 mientras el teléfono cruza al lado izquierdo.',
  },
  herramientas: {
    title: 'Expo y Vite no son lo mismo',
    durationSec: 55,
    theory: [
      'React (biblioteca) vs renderizadores: react-dom y react-native',
      'Vite: herramienta de build y servidor de desarrollo',
      'Expo: plataforma sobre React Native (SDK, Expo Go, builds y actualizaciones)',
    ],
    speech:
      'Antes de comparar, conviene separar dos cosas que se suelen mezclar: Vite y Expo no son equivalentes. Vite es una herramienta de build. Levanta un servidor de desarrollo que muestra cada cambio al instante y, al final, empaqueta la app en archivos estáticos —HTML, JavaScript y CSS— que cualquier servidor puede entregar. No necesita esconder mucho más, porque la plataforma ya es el navegador. Expo, en cambio, es una plataforma completa encima de React Native, y hoy es el camino que recomienda la propia documentación de React Native. Esconde todo lo que hay detrás de una app nativa: Xcode, Android Studio, certificados, firmas y los módulos para cámara o sensores. Por eso, con Expo Go, vimos la app en el celular desde el primer día. Vite resuelve un problema chico porque la web ya está resuelta; Expo resuelve uno grande porque lo nativo es complejo.',
    cue: 'Recorrer la tabla fila por fila: qué es, qué entrega, qué esconde.',
  },
  'react-vs-rn': {
    title: 'React vs React Native: mismo modelo, distinto destino',
    durationSec: 65,
    theory: [
      'Learn once, write anywhere (React Native)',
      'Qué se dibuja al final: DOM vs vistas nativas',
      'Arquitectura web en capas vs binario autocontenido',
    ],
    speech:
      'Con eso claro: React y React Native comparten el modelo —componentes, props, estado y hooks—, pero no el destino. React dibuja elementos HTML en el navegador; React Native dibuja vistas nativas del sistema. Por eso la sintaxis es tan distinta: en React Native no hay HTML. Un div pasa a ser un View, un párrafo pasa a ser un Text, el CSS pasa a ser objetos de estilo sin cascada, y la URL pasa a ser una pila de pantallas. Meta lo resume como «aprendé una vez, escribí en cualquier lado», que no es lo mismo que «escribí una vez». Para una carrera, esto pesa. La sintaxis de React es HTML, CSS y HTTP, lo mismo que vemos en el resto del plan, y la arquitectura queda a la vista: el navegador, una API y una base de datos, cada uno por separado. React Native tiende a lo monolítico: interfaz, lógica y módulos nativos viajan juntos dentro de un mismo binario. Es más potente, pero más difícil de ver por dentro.',
    cue: 'Señalar el teléfono izquierdo (cajas div, barra del navegador) y luego el derecho (View, app nativa).',
  },
  'por-que-pwa': {
    title: 'Una web que se comporta como app',
    durationSec: 60,
    theory: [
      'La Web como Plataforma Abierta: Manifest, Service Worker y APIs web',
      'Mejora progresiva (progressive enhancement)',
      'Distribución por URL: sin tiendas, sin revisión, sin comisiones',
    ],
    speech:
      '¿Por qué una PWA se siente como una app? Porque, según La Web como Plataforma Abierta, se apoya en tres piezas. El manifest le dice al sistema cómo instalarla: con ícono propio y en pantalla completa, sin la barra del navegador. El Service Worker guarda la app en el teléfono, así que abre sin conexión y se actualiza sola. Y las APIs web le dan cámara, almacenamiento y sensores, con mejora progresiva: si un navegador no soporta algo, la app sigue andando sin eso. Para una app de gestión de datos, quien la usa casi no nota la diferencia. Y para un proyecto universitario, la ventaja es enorme: el docente corrige abriendo una URL, cada push se publica en segundos y, si algo se rompe, se vuelve atrás igual de rápido. No hay tiendas, ni revisión, ni firmas, ni cuentas de desarrollador pagas. Preferimos la flexibilidad de un deploy a toda la maquinaria de actualizaciones de una app nativa.',
    cue: 'Cerrar señalando la nota inferior: «una URL para corregir».',
  },
  'cuando-expo': {
    title: '¿Cuándo conviene Expo?',
    durationSec: 60,
    theory: [
      'Ventajas del cross-platform nativo según la cátedra',
      'Distribución en tiendas, firmas y actualizaciones OTA (EAS)',
      'No hay una tecnología superior: depende del contexto',
    ],
    speech:
      'Ahora, esto no quiere decir que la PWA gane siempre. Si ExpenseTracker fuera un producto serio, con usuarios reales y años por delante, Expo sería la opción fuerte. Primero, distribución: con sus servicios, Expo compila, firma y sube la app a las tiendas, y manda actualizaciones por aire sin volver a pasar por revisión. Segundo, mantenimiento: cada versión del SDK acompaña los cambios de iOS y Android, así que la compatibilidad la sostiene un equipo dedicado y no nosotros. Tercero, rendimiento y hardware: las vistas son nativas, así que las listas largas y las animaciones van más fluidas, y hay hápticos completos, tareas en segundo plano y notificaciones completas en iPhone. En la PWA, cada límite del navegador lo resolvimos con creatividad: una cola propia para las fotos sin conexión, un aviso cuando el iPhone no vibra. Para aprender, eso vale mucho. En un producto, ese ingenio se convierte en costo de mantenimiento.',
    cue: 'Recorrer los tres pilares; remarcar la nota final sobre creatividad vs costo.',
  },
  'camara-permisos': {
    title: 'Cámara guiada y permisos',
    durationSec: 55,
    theory: [
      '¿Solo una foto o controlar la captura?',
      'Permiso just-in-time y Pre-Permission Dialog',
      'Degradación elegante si se rechaza',
    ],
    speech:
      'Con la PWA elegida, el Sprint 4 pedía usar el dispositivo. La teoría de Cámara y Captura Multimedia hace una pregunta clave: ¿alcanza con una foto, o necesito controlar cómo se saca? Para leer un ticket, una foto borrosa o con reflejo no sirve, así que controlamos la captura dentro de la app. La cámara mide la luz, los reflejos, la nitidez y si el teléfono está quieto, y dispara sola cuando todo está bien. Con los permisos seguimos las tres reglas de la cátedra: pedirlo justo cuando la persona toca «Escanear ticket», explicar antes para qué lo usamos y, si dice que no, que la app siga siendo útil con la galería o la carga manual.',
    cue: 'Las pestañas de código quedan de respaldo; señalar la mano con el teléfono frente al ticket.',
  },
  'red-neuronal': {
    title: 'Leer el ticket: primero el teléfono, después la nube',
    durationSec: 50,
    theory: [
      'Procesamiento local primero (mejora progresiva)',
      'Lo que cuesta dinero pasa por el servidor',
      'La persona siempre confirma',
    ],
    speech:
      'Para leer el ticket elegimos un orden que también es mejora progresiva. Primero lee el propio teléfono, con Tesseract, una red neuronal que recorre cada renglón: es gratis y funciona sin internet. Solo si duda —si su confianza baja de 80 sobre 100— le pedimos ayuda a una IA en la nube, siempre a través de nuestro Worker. Así cuidamos el costo: el plan gratuito alcanza para unas 490 lecturas por día y pusimos un tope de medio dólar por mes. Y nunca guardamos a ciegas: la persona siempre revisa y confirma.',
    cue: 'Señalar la red neuronal 3D flotando sobre el teléfono acostado.',
  },
  flujo: {
    title: 'Escanear un comprobante (paso a paso)',
    durationSec: 85,
    theory: [
      'Captura, optimización local, lectura y almacenamiento',
      'Cada dato en su lugar: CDN para imágenes, base documental para datos',
    ],
    speech: 'Veámoslo en la app real, en cinco pasos grabados sobre la PWA.',
    cue: 'Usar → para recorrer los 5 pasos dentro de esta diapositiva antes de pasar a Peticiones.',
    stepSpeeches: [
      {
        label: '1 · Cámara guiada',
        durationSec: 15,
        speech:
          'Paso 1: la cámara guiada espera a que los cuatro indicadores estén en verde y dispara sola, recortando solo el ticket.',
        cue: 'Esperar a ver los tildes verdes y el flash de captura en el clip 01.',
      },
      {
        label: '2 · Optimizar a WebP',
        durationSec: 15,
        speech:
          'Paso 2: antes de subirla, achicamos la foto en el propio teléfono, como pide la cátedra: de 64 a 21 kilobytes. Menos datos móviles y subidas más rápidas.',
        cue: 'Mostrar cómo la barra baja de 64 KB a 21 KB en el clip 02.',
      },
      {
        label: '3 · OCR local (LSTM)',
        durationSec: 15,
        speech:
          'Paso 3: el teléfono lee el ticket sin internet y completa solo el comercio, el total y la categoría.',
        cue: 'Dejar correr la línea de escaneo sobre los renglones en el clip 03.',
      },
      {
        label: '4 · IA si duda',
        durationSec: 15,
        speech:
          'Paso 4: con un ticket gastado, la lectura local duda. Ahí entra la IA; y si falla la red, la app muestra lo que leyó, marcado para revisar.',
        cue: 'Destacar la tarjeta «Nunca se guarda a ciegas» en el clip 04.',
      },
      {
        label: '5 · Cloudinary + Firestore',
        durationSec: 15,
        speech:
          'Paso 5: cada dato a su lugar. La imagen va a Cloudinary, que está hecho para archivos; Firestore guarda los datos del gasto y el enlace a la foto.',
        cue: 'Mostrar el documento de Firestore y avanzar a Peticiones.',
      },
    ],
  },
  peticiones: {
    title: 'Cómo viajan las peticiones',
    durationSec: 75,
    theory: [
      'Cliente, borde y nube: qué corre en cada lugar y por qué',
      'Todo lo que llega al navegador es público',
      'Offline first con Cloud Firestore',
    ],
    speech:
      'Este diagrama muestra por dónde viaja cada pedido: el teléfono, el borde de Cloudflare con nuestro Worker, y la nube con Firebase y Cloudinary. La regla que lo ordena todo es una sola: todo lo que llega al navegador es público.',
    cue: 'Usar → para recorrer los 4 flujos; dejar que el paquete complete una vuelta en cada uno.',
    stepSpeeches: [
      {
        label: '1 · Detectar ticket (IA)',
        durationSec: 15,
        speech:
          'Leer con IA cuesta dinero, así que no puede llamarse desde el navegador. Pasa por el Worker, que verifica quién pide y cuánto lleva gastado antes de llamar al modelo.',
        cue: 'Señalar el salto Worker → Firebase: ahí se frena cualquier abuso antes de gastar.',
      },
      {
        label: '2 · Guardar gasto',
        durationSec: 15,
        speech:
          'Guardar un gasto, en cambio, no necesita servidor propio: la foto sube directo a Cloudinary y el gasto aparece en pantalla al instante, antes de que la nube confirme.',
        cue: 'Marcar que el Worker no participa.',
      },
      {
        label: '3 · Sin conexión',
        durationSec: 15,
        speech:
          'Sin conexión, el gasto queda guardado en el teléfono y la foto espera en una cola. Cuando vuelve internet, todo se sincroniza solo.',
        cue: 'Señalar IndexedDB como punto de espera entre el teléfono y la nube.',
      },
      {
        label: '4 · Borrar comprobante',
        durationSec: 15,
        speech:
          'Borrar una imagen en Cloudinary requiere una clave secreta. Esa clave nunca llega al navegador: vive en el Worker, que además revisa que ningún otro gasto use esa foto.',
        cue: 'Cerrar con la idea: lo que necesita secretos vive en el Worker.',
      },
    ],
  },
  arquitectura: {
    title: 'Por qué Firebase y Cloudinary',
    durationSec: 55,
    theory: [
      'Backend as a Service (Offline First con Cloud Firestore)',
      'Almacenamiento en la nube: imágenes fuera de la base de datos',
      'Servidor intermedio solo para secretos y costos',
    ],
    speech:
      '¿Por qué Firebase y Cloudinary? Porque son servicios listos para usar, lo que la cátedra llama Backend as a Service. Firebase nos dio base de datos, sincronización en tiempo real y modo sin conexión sin escribir un servidor. Cloudinary nos dio almacenamiento de imágenes en un CDN, con miniaturas que se piden por URL. Y nuestro Worker quedó mínimo: solo hace lo que necesita un secreto o cuesta dinero. Para un proyecto cerrado, con pocos usuarios y un cuatrimestre de plazo, es la combinación ideal: plan gratuito, cero servidores que operar y toda la energía puesta en la app. La contracara aparece al crecer: Firestore cobra por cada lectura, sus consultas son limitadas comparadas con SQL, y salir de un proveedor así cuesta caro.',
    cue: 'Señalar los 3 bloques; terminar en la nota sobre los límites.',
  },
  escalar: {
    title: 'Cómo escalaría',
    durationSec: 60,
    theory: [
      'De BaaS a infraestructura propia (AWS o Cloudflare)',
      'Base relacional gestionada y sesiones del lado del servidor',
      'Almacenamiento de objetos con enlaces firmados y colas de trabajo',
    ],
    speech:
      'Si ExpenseTracker tuviera que escalar, cambiaríamos el BaaS por infraestructura propia, en AWS o en Cloudflare. Los datos irían a una base relacional real, como PostgreSQL gestionado: usuarios, gastos y categorías con relaciones, índices, migraciones y backups. Las sesiones dejarían de ser anónimas: login propio o con un proveedor de identidad, y una sesión guardada en el servidor y atada a una cookie segura, que se puede revocar. Las imágenes irían a un almacenamiento de objetos como S3 o R2, con enlaces firmados y un CDN adelante. Y el backend sería una API propia, con colas para el OCR y la IA, así un pico de tickets no tira la app. Es más trabajo y más costo fijo, pero el costo crece de forma predecible y los datos son nuestros.',
    cue: 'Recorrer las 4 filas: datos, sesiones, imágenes, backend.',
  },
  vibracion: {
    title: 'Vibration API en cada acción',
    durationSec: 40,
    theory: [
      'Vibration API (navigator.vibrate)',
      'Las pantallas no hablan directo con el sensor',
      'Mejora progresiva en iOS/Safari',
    ],
    speech:
      'Como sensor elegimos la vibración, para confirmar acciones sin mirar la pantalla: guardar, borrar o un error se sienten distinto. Todos los botones pasan por un único punto que decide cómo vibrar, así que ninguna pantalla toca el sensor directo. Y acá aparece el límite de la PWA que comentamos: en iPhone, Safari no permite vibrar. No lo escondimos: el interruptor queda deshabilitado con una explicación y la app sigue funcionando. En React Native, esto habría andado en los dos sistemas.',
    cue: 'Hacer clic en «Eliminado» y «Error» para hacer vibrar el teléfono 3D.',
  },
  cierre: {
    title: 'Conclusión y cierre',
    durationSec: 35,
    theory: ['No hay una tecnología superior: hay una que encaja con el problema'],
    speech:
      'Para cerrar, la idea central de la cátedra: no hay una tecnología superior en todo, sino una que encaja mejor con el problema. Para una app de gestión de datos, en un contexto universitario, la PWA nos dio distribución por URL, deploy en segundos y una arquitectura web fácil de entender. Si mañana fuera un producto, sabemos qué cambiaríamos: Expo para la app y una infraestructura propia para los datos. Pueden escanear el QR y probarla ahora. Muchas gracias, quedamos abiertos a preguntas.',
    cue: 'Mantener el QR visible durante la ronda de preguntas.',
  },
};

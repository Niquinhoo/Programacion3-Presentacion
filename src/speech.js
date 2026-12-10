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
  'baas',
  'por-que-cloudinary',
  'llamadas-api',
  'aliados',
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
    durationSec: 75,
    theory: [
      'Learn once, write anywhere (React Native)',
      'Mismo núcleo, distinto renderizador: react-dom vs Fabric (Hermes, JSI, Yoga)',
      'Qué se dibuja al final: DOM vs vistas nativas',
      'Arquitectura web en capas vs binario autocontenido',
    ],
    speech:
      'Con eso claro: React y React Native comparten el núcleo —componentes, props, estado, hooks y el algoritmo que calcula qué cambió—, pero no el renderizador. Esa es la diferencia de fondo. En la web, react-dom traduce cada componente a elementos del DOM, y el navegador los estiliza y los dibuja con su propio motor. En React Native no hay navegador: el JavaScript corre en Hermes, un motor hecho para móviles, y a través de JSI el renderizador Fabric le pide al sistema operativo vistas reales: un View termina siendo un UIView en iOS o un android.view.View en Android. Por eso cambia la sintaxis: sin DOM no hay div ni p, sino View y Text; sin motor de CSS no hay cascada, sino objetos de estilo con Flexbox, que calcula una biblioteca llamada Yoga; y sin URL, la navegación es una pila de pantallas. Meta lo resume como «aprendé una vez, escribí en cualquier lado», que no es lo mismo que «escribí una vez». Para una carrera, esto pesa: React se apoya en HTML, CSS y HTTP, lo mismo que el resto del plan, y la arquitectura queda a la vista: navegador, API y base de datos, cada uno por separado. React Native empaqueta interfaz, lógica y módulos nativos en un mismo binario: más potente, pero más difícil de ver por dentro.',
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
  baas: {
    title: 'BaaS vs backend tradicional',
    durationSec: 60,
    theory: [
      'Backend as a Service (Offline First con Cloud Firestore)',
      'Arquitectura en capas: cliente, servidor intermedio y servicios',
      'Todo lo que llega al navegador es público',
    ],
    speech:
      'Pasemos a la infraestructura. En un backend tradicional, nosotros escribimos el servidor: las rutas, las validaciones, las consultas a la base, los permisos y el despliegue. Un Backend as a Service invierte eso: el proveedor ya tiene el servidor, y la app le habla directo con un SDK o una API. La seguridad deja de ser código y pasa a ser reglas declarativas: en ExpenseTracker, las reglas de Firestore validan cada gasto —el título, el monto, la categoría y que el comprobante sea una URL de Cloudinary—. El escalado, las réplicas y los backups los opera el proveedor. ¿El precio? Es gratis al empezar, pero se paga por operación y quedamos atados a su modelo de datos. Y hay cosas que un BaaS no puede hacer desde el navegador: guardar un secreto o controlar un gasto. Para eso dejamos un Worker mínimo, con solo dos rutas.',
    cue: 'Recorrer las cuatro filas de la tabla; cerrar en la nota del Worker mínimo.',
  },
  'por-que-cloudinary': {
    title: '¿Por qué Cloudinary?',
    durationSec: 55,
    theory: [
      'Almacenamiento en la nube: archivos fuera de la base de datos',
      'Transformaciones por URL y CDN',
      'Subida unsigned: sin secretos en el cliente',
    ],
    speech:
      '¿Por qué Cloudinary y no otro servicio para las imágenes? Tres razones. Primero, sube directo desde el navegador con un upload preset unsigned: no hace falta un servidor propio y el API Secret nunca sale de nuestro Worker. Segundo, transforma por URL: si agregamos c_fill, w_144, h_144 y f_webp a la dirección, Cloudinary devuelve una miniatura cuadrada en WebP, sin programar nada. Tercero, entrega cada imagen desde un CDN con caché y tiene un plan gratuito sin tarjeta. Firebase Storage o Amazon S3 también guardan archivos, pero solo guardan: para las miniaturas habría que sumar una función en la nube o un servidor que las genere. Además, los buckets nuevos de Firebase Storage ahora piden el plan pago Blaze. Para un proyecto universitario, Cloudinary resolvía todo con una URL.',
    cue: 'Señalar el pilar 02 y leer la transformación de la URL en voz alta.',
  },
  'llamadas-api': {
    title: 'Cómo se llama a cada API: REST, SDK y firma',
    durationSec: 70,
    theory: [
      'API REST: HTTP, multipart/form-data y respuesta JSON',
      'SDK del proveedor: caché local y sincronización',
      'Firma HMAC/SHA-1 en el servidor intermedio',
    ],
    speech:
      'Las dos APIs se llaman de forma muy distinta, y eso también es teoría. Cloudinary es REST puro: armamos un FormData con el archivo y el upload preset, y hacemos un POST con fetch a api.cloudinary.com, con el nombre de nuestra nube y la ruta image/upload. La respuesta es un JSON, y lo que nos importa es la secure_url. Firestore, en cambio, se usa con su SDK: no escribimos ninguna URL ni ningún fetch. doc genera el id en el teléfono, setDoc escribe primero en la caché local y sincroniza cuando hay red, y onSnapshot nos avisa cada cambio en tiempo real. Y la tercera pestaña es la excepción: borrar en Cloudinary exige una firma hecha con el API Secret. Por eso esa llamada la hace el Worker: arma los parámetros, los firma y recién ahí llama a image/destroy.',
    cue: 'Abrir las tres pestañas en orden: Cloudinary, Firestore y Worker.',
  },
  aliados: {
    title: 'Firebase y Cloudinary se reparten la tarea',
    durationSec: 45,
    theory: [
      'Cada dato en su lugar: CDN para archivos, base documental para datos',
      'Security Rules como contrato entre servicios',
    ],
    speech:
      'Acá se ve cómo trabajan juntos. Cloudinary recibe la foto y devuelve su enlace, la secure_url: es el punto azul que viaja hacia Firebase. Firestore guarda el gasto con ese enlace, y sus reglas solo aceptan URLs de Cloudinary, así que los dos servicios quedan atados por contrato. Después, el listado pide cada miniatura por URL a Cloudinary, y Firestore avisa en tiempo real cuando aparece un gasto nuevo. Ninguno hace el trabajo del otro: los archivos van a un CDN y los datos, a una base documental.',
    cue: 'Señalar el paquete azul que viaja de Cloudinary a Firebase con la etiqueta secure_url.',
  },
  escalar: {
    title: 'BaaS vs infraestructura propia: AWS o Cloudflare',
    durationSec: 65,
    theory: [
      'De BaaS a infraestructura propia (AWS o Cloudflare)',
      'Base relacional gestionada y sesiones del lado del servidor',
      'Almacenamiento de objetos con enlaces firmados y colas de trabajo',
    ],
    speech:
      'A la izquierda queda lo que usamos hoy; a la derecha, adónde iríamos si ExpenseTracker tuviera que escalar. Los datos pasarían a una base relacional, PostgreSQL: en AWS sería RDS; en Cloudflare, D1 o un Postgres conectado con Hyperdrive. Las sesiones dejarían de ser anónimas: login y una sesión guardada en el servidor, atada a una cookie segura que se puede revocar. Las imágenes irían a un almacenamiento de objetos: S3 con CloudFront, o R2, que no cobra la salida de datos. Y el backend sería una API propia con colas para el OCR y la IA: Lambda con SQS, o Workers con Queues. ¿Cuál de las dos? AWS ofrece el catálogo completo y control de red, organizado por regiones. Cloudflare corre todo en el borde, cerca de cada usuario, y ya lo conocemos por el Worker. Las dos son más trabajo que un BaaS, pero el costo crece de forma predecible y los datos son nuestros.',
    cue: 'Señalar los logos de la izquierda (hoy) y los de la derecha (a escala) mientras se recorren las filas.',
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

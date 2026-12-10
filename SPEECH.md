# Guion oral de exposición — ExpenseTracker (Programación III · UNViMe)

Duración estimada: **~16 minutos** (17 diapositivas, con 5 pasos en el escáner y 4 flujos de red en el diagrama isométrico).  
Atajos en vivo: `←` / `→` o `PageUp` / `PageDown` para avanzar, **`N`** para abrir o cerrar este guion en pantalla, **`Ventana aparte ↗`** para abrir `?presenter=1` en el monitor del expositor.

**Idea rectora:** el guion cuenta *por qué* tomamos cada decisión, apoyado en la teoría de la cátedra. Los datos técnicos finos (umbrales, firmas, códigos HTTP) no se dicen en voz alta: quedan en [Respaldo técnico](#respaldo-técnico-para-preguntas) para responder preguntas.

**Hilo de la exposición:**

1. **El desafío y el método** (01–02): por qué ExpenseTracker, por qué sprints, por qué ese orden de tecnologías.
2. **Las plataformas** (03–06): Expo vs Vite, React vs React Native, por qué PWA en la universidad y cuándo sí Expo.
3. **El dispositivo en la práctica** (07–10): cámara, lectura del ticket, demo y peticiones.
4. **La infraestructura** (11–15): BaaS vs backend tradicional, por qué Cloudinary, cómo se llama a cada API, Firebase y Cloudinary trabajando juntos (logos 3D) y la comparación con AWS y Cloudflare.
5. **Cierre** (16–17): el sensor y la conclusión.

**Orden de la exposición:** primero lo que se dio en cada sprint (01–02) y recién después la teoría que explica las diferencias (03–06 para plataformas, 11–15 para infraestructura).

**Si hay que bajar a ~12 minutos:** decir solo la frase de presentación en *Peticiones* y en *Paso a paso* (dejar correr los clips), mostrar *Cómo se llama a cada API* solo con la pestaña de Cloudinary y pasar el detalle de AWS vs Cloudflare a la ronda de preguntas.

---

## Guion diapositiva por diapositiva

### 01 · El desafío — ExpenseTracker (~40 s)
> *En escena: dejar que el teléfono gire a la portada con el video de la PWA corriendo en pantalla.*  
> *Teoría: Introducción al Desarrollo Móvil · Apps de gestión de datos: el caso que la cátedra usa para comparar plataformas*

«Hola. Hoy presentamos ExpenseTracker, el proyecto de Programación III. El desafío es simple a propósito: una app para anotar gastos. Es un problema que todos conocen, así que nadie tiene que aprender el dominio y toda la atención va a la tecnología. Y es un problema que crece solo: primero una lista, después guardar los datos, después sincronizarlos en la nube y, al final, sacarle una foto al ticket. Cada uno de esos pasos es un tema de la materia. Además, la cátedra señala a las apps de gestión de datos como el terreno donde más se discute qué plataforma conviene. Eso es lo que vamos a contar: no solo qué hicimos, sino por qué.»

---

### 02 · Sprints y curva de aprendizaje (STP1 → STP4) (~60 s)
> *En escena: señalar cada fila STP1 → STP4 mientras el teléfono cruza al lado izquierdo.*  
> *Teoría: Trabajo iterativo: incremento funcional y publicado en cada sprint · Historias de usuario con criterios de aceptación · Comparar tecnologías, no declarar una ganadora (consigna STP2)*

«¿Por qué en sprints? Porque cada sprint termina con algo que funciona y se publica: una rama, una URL y un informe. Eso nos hizo trabajar como en un proyecto real: historias de usuario con criterios de aceptación, entregar, recibir correcciones y ajustar en el siguiente. Si algo salía mal, perdíamos un sprint, no el cuatrimestre. Y el orden de las tecnologías es una curva de aprendizaje pensada. En el Sprint 1, React Native con Expo: componentes y navegación, viendo la app en el celular sin compilar nada. En el Sprint 2, la misma app en React con Vite como PWA: al rehacerla, las diferencias entre plataformas aparecen solas. En el Sprint 3, estado y datos con Context y Firestore, en las dos. Y en el Sprint 4, el dispositivo: cámara, nube y un sensor, pero en un solo proyecto. Recién ahí elegimos, y elegimos con la evidencia de tres sprints.»

---

### 03 · Expo y Vite no son lo mismo (~55 s)
> *En escena: recorrer la tabla fila por fila: qué es, qué entrega, qué esconde.*  
> *Teoría: React (biblioteca) vs renderizadores: react-dom y react-native · Vite: herramienta de build y servidor de desarrollo · Expo: plataforma sobre React Native (SDK, Expo Go, builds y actualizaciones)*

«Antes de comparar, conviene separar dos cosas que se suelen mezclar: Vite y Expo no son equivalentes. Vite es una herramienta de build. Levanta un servidor de desarrollo que muestra cada cambio al instante y, al final, empaqueta la app en archivos estáticos —HTML, JavaScript y CSS— que cualquier servidor puede entregar. No necesita esconder mucho más, porque la plataforma ya es el navegador. Expo, en cambio, es una plataforma completa encima de React Native, y hoy es el camino que recomienda la propia documentación de React Native. Esconde todo lo que hay detrás de una app nativa: Xcode, Android Studio, certificados, firmas y los módulos para cámara o sensores. Por eso, con Expo Go, vimos la app en el celular desde el primer día. Vite resuelve un problema chico porque la web ya está resuelta; Expo resuelve uno grande porque lo nativo es complejo.»

---

### 04 · React vs React Native: mismo modelo, distinto destino (~75 s)
> *En escena: señalar el teléfono izquierdo (cajas div, barra del navegador) y luego el derecho (View, app nativa).*  
> *Teoría: Learn once, write anywhere (React Native) · Mismo núcleo, distinto renderizador: react-dom vs Fabric (Hermes, JSI, Yoga) · Qué se dibuja al final: DOM vs vistas nativas · Arquitectura web en capas vs binario autocontenido*

«Con eso claro: React y React Native comparten el núcleo —componentes, props, estado, hooks y el algoritmo que calcula qué cambió—, pero no el renderizador. Esa es la diferencia de fondo. En la web, react-dom traduce cada componente a elementos del DOM, y el navegador los estiliza y los dibuja con su propio motor. En React Native no hay navegador: el JavaScript corre en Hermes, un motor hecho para móviles, y a través de JSI el renderizador Fabric le pide al sistema operativo vistas reales: un View termina siendo un UIView en iOS o un android.view.View en Android. Por eso cambia la sintaxis: sin DOM no hay div ni p, sino View y Text; sin motor de CSS no hay cascada, sino objetos de estilo con Flexbox, que calcula una biblioteca llamada Yoga; y sin URL, la navegación es una pila de pantallas. Meta lo resume como «aprendé una vez, escribí en cualquier lado», que no es lo mismo que «escribí una vez». Para una carrera, esto pesa: React se apoya en HTML, CSS y HTTP, lo mismo que el resto del plan, y la arquitectura queda a la vista: navegador, API y base de datos, cada uno por separado. React Native empaqueta interfaz, lógica y módulos nativos en un mismo binario: más potente, pero más difícil de ver por dentro.»

---

### 05 · Una web que se comporta como app (~60 s)
> *En escena: cerrar señalando la nota inferior: «una URL para corregir».*  
> *Teoría: La Web como Plataforma Abierta: Manifest, Service Worker y APIs web · Mejora progresiva (progressive enhancement) · Distribución por URL: sin tiendas, sin revisión, sin comisiones*

«¿Por qué una PWA se siente como una app? Porque, según La Web como Plataforma Abierta, se apoya en tres piezas. El manifest le dice al sistema cómo instalarla: con ícono propio y en pantalla completa, sin la barra del navegador. El Service Worker guarda la app en el teléfono, así que abre sin conexión y se actualiza sola. Y las APIs web le dan cámara, almacenamiento y sensores, con mejora progresiva: si un navegador no soporta algo, la app sigue andando sin eso. Para una app de gestión de datos, quien la usa casi no nota la diferencia. Y para un proyecto universitario, la ventaja es enorme: el docente corrige abriendo una URL, cada push se publica en segundos y, si algo se rompe, se vuelve atrás igual de rápido. No hay tiendas, ni revisión, ni firmas, ni cuentas de desarrollador pagas. Preferimos la flexibilidad de un deploy a toda la maquinaria de actualizaciones de una app nativa.»

---

### 06 · ¿Cuándo conviene Expo? (~60 s)
> *En escena: recorrer los tres pilares; remarcar la nota final sobre creatividad vs costo.*  
> *Teoría: Ventajas del cross-platform nativo según la cátedra · Distribución en tiendas, firmas y actualizaciones OTA (EAS) · No hay una tecnología superior: depende del contexto*

«Ahora, esto no quiere decir que la PWA gane siempre. Si ExpenseTracker fuera un producto serio, con usuarios reales y años por delante, Expo sería la opción fuerte. Primero, distribución: con sus servicios, Expo compila, firma y sube la app a las tiendas, y manda actualizaciones por aire sin volver a pasar por revisión. Segundo, mantenimiento: cada versión del SDK acompaña los cambios de iOS y Android, así que la compatibilidad la sostiene un equipo dedicado y no nosotros. Tercero, rendimiento y hardware: las vistas son nativas, así que las listas largas y las animaciones van más fluidas, y hay hápticos completos, tareas en segundo plano y notificaciones completas en iPhone. En la PWA, cada límite del navegador lo resolvimos con creatividad: una cola propia para las fotos sin conexión, un aviso cuando el iPhone no vibra. Para aprender, eso vale mucho. En un producto, ese ingenio se convierte en costo de mantenimiento.»

---

### 07 · Cámara guiada y permisos (~55 s)
> *En escena: las pestañas de código quedan de respaldo; señalar la mano con el teléfono frente al ticket.*  
> *Teoría: ¿Solo una foto o controlar la captura? · Permiso just-in-time y Pre-Permission Dialog · Degradación elegante si se rechaza*

«Con la PWA elegida, el Sprint 4 pedía usar el dispositivo. La teoría de Cámara y Captura Multimedia hace una pregunta clave: ¿alcanza con una foto, o necesito controlar cómo se saca? Para leer un ticket, una foto borrosa o con reflejo no sirve, así que controlamos la captura dentro de la app. La cámara mide la luz, los reflejos, la nitidez y si el teléfono está quieto, y dispara sola cuando todo está bien. Con los permisos seguimos las tres reglas de la cátedra: pedirlo justo cuando la persona toca «Escanear ticket», explicar antes para qué lo usamos y, si dice que no, que la app siga siendo útil con la galería o la carga manual.»

---

### 08 · Leer el ticket: primero el teléfono, después la nube (~50 s)
> *En escena: señalar la red neuronal 3D flotando sobre el teléfono acostado.*  
> *Teoría: Procesamiento local primero (mejora progresiva) · Lo que cuesta dinero pasa por el servidor · La persona siempre confirma*

«Para leer el ticket elegimos un orden que también es mejora progresiva. Primero lee el propio teléfono, con Tesseract, una red neuronal que recorre cada renglón: es gratis y funciona sin internet. Solo si duda —si su confianza baja de 80 sobre 100— le pedimos ayuda a una IA en la nube, siempre a través de nuestro Worker. Así cuidamos el costo: el plan gratuito alcanza para unas 490 lecturas por día y pusimos un tope de medio dólar por mes. Y nunca guardamos a ciegas: la persona siempre revisa y confirma.»

---

### 09 · Escanear un comprobante (paso a paso) (~85 s)
> *En escena: usar → para recorrer los 5 pasos dentro de esta diapositiva antes de pasar a Peticiones.*  
> *Teoría: Captura, optimización local, lectura y almacenamiento · Cada dato en su lugar: CDN para imágenes, base documental para datos*

«Veámoslo en la app real, en cinco pasos grabados sobre la PWA.»

1. **Cámara guiada:** «Paso 1: la cámara guiada espera a que los cuatro indicadores estén en verde y dispara sola, recortando solo el ticket.»
2. **Optimizar a WebP:** «Paso 2: antes de subirla, achicamos la foto en el propio teléfono, como pide la cátedra: de 64 a 21 kilobytes. Menos datos móviles y subidas más rápidas.»
3. **OCR local (LSTM):** «Paso 3: el teléfono lee el ticket sin internet y completa solo el comercio, el total y la categoría.»
4. **IA si duda:** «Paso 4: con un ticket gastado, la lectura local duda. Ahí entra la IA; y si falla la red, la app muestra lo que leyó, marcado para revisar.»
5. **Cloudinary + Firestore:** «Paso 5: cada dato a su lugar. La imagen va a Cloudinary, que está hecho para archivos; Firestore guarda los datos del gasto y el enlace a la foto.»

---

### 10 · Cómo viajan las peticiones (~75 s)
> *En escena: usar → para recorrer los 4 flujos; dejar que el paquete complete una vuelta en cada uno.*  
> *Teoría: Cliente, borde y nube: qué corre en cada lugar y por qué · Todo lo que llega al navegador es público · Offline first con Cloud Firestore*

«Este diagrama muestra por dónde viaja cada pedido: el teléfono, el borde de Cloudflare con nuestro Worker, y la nube con Firebase y Cloudinary. La regla que lo ordena todo es una sola: todo lo que llega al navegador es público.»

1. **Detectar ticket (IA):** «Leer con IA cuesta dinero, así que no puede llamarse desde el navegador. Pasa por el Worker, que verifica quién pide y cuánto lleva gastado antes de llamar al modelo.»
2. **Guardar gasto:** «Guardar un gasto, en cambio, no necesita servidor propio: la foto sube directo a Cloudinary y el gasto aparece en pantalla al instante, antes de que la nube confirme.»
3. **Sin conexión:** «Sin conexión, el gasto queda guardado en el teléfono y la foto espera en una cola. Cuando vuelve internet, todo se sincroniza solo.»
4. **Borrar comprobante:** «Borrar una imagen en Cloudinary requiere una clave secreta. Esa clave nunca llega al navegador: vive en el Worker, que además revisa que ningún otro gasto use esa foto.»

---

### 11 · BaaS vs backend tradicional (~60 s)
> *En escena: recorrer las cuatro filas de la tabla; cerrar en la nota del Worker mínimo.*  
> *Teoría: Backend as a Service (Offline First con Cloud Firestore) · Arquitectura en capas: cliente, servidor intermedio y servicios · Todo lo que llega al navegador es público*

«Pasemos a la infraestructura. En un backend tradicional, nosotros escribimos el servidor: las rutas, las validaciones, las consultas a la base, los permisos y el despliegue. Un Backend as a Service invierte eso: el proveedor ya tiene el servidor, y la app le habla directo con un SDK o una API. La seguridad deja de ser código y pasa a ser reglas declarativas: en ExpenseTracker, las reglas de Firestore validan cada gasto —el título, el monto, la categoría y que el comprobante sea una URL de Cloudinary—. El escalado, las réplicas y los backups los opera el proveedor. ¿El precio? Es gratis al empezar, pero se paga por operación y quedamos atados a su modelo de datos. Y hay cosas que un BaaS no puede hacer desde el navegador: guardar un secreto o controlar un gasto. Para eso dejamos un Worker mínimo, con solo dos rutas.»

---

### 12 · ¿Por qué Cloudinary? (~55 s)
> *En escena: señalar el pilar 02 y leer la transformación de la URL en voz alta.*  
> *Teoría: Almacenamiento en la nube: archivos fuera de la base de datos · Transformaciones por URL y CDN · Subida unsigned: sin secretos en el cliente*

«¿Por qué Cloudinary y no otro servicio para las imágenes? Tres razones. Primero, sube directo desde el navegador con un upload preset unsigned: no hace falta un servidor propio y el API Secret nunca sale de nuestro Worker. Segundo, transforma por URL: si agregamos c_fill, w_144, h_144 y f_webp a la dirección, Cloudinary devuelve una miniatura cuadrada en WebP, sin programar nada. Tercero, entrega cada imagen desde un CDN con caché y tiene un plan gratuito sin tarjeta. Firebase Storage o Amazon S3 también guardan archivos, pero solo guardan: para las miniaturas habría que sumar una función en la nube o un servidor que las genere. Además, los buckets nuevos de Firebase Storage ahora piden el plan pago Blaze. Para un proyecto universitario, Cloudinary resolvía todo con una URL.»

---

### 13 · Cómo se llama a cada API: REST, SDK y firma (~70 s)
> *En escena: abrir las tres pestañas en orden: Cloudinary, Firestore y Worker.*  
> *Teoría: API REST: HTTP, multipart/form-data y respuesta JSON · SDK del proveedor: caché local y sincronización · Firma HMAC/SHA-1 en el servidor intermedio*

«Las dos APIs se llaman de forma muy distinta, y eso también es teoría. Cloudinary es REST puro: armamos un FormData con el archivo y el upload preset, y hacemos un POST con fetch a api.cloudinary.com, con el nombre de nuestra nube y la ruta image/upload. La respuesta es un JSON, y lo que nos importa es la secure_url. Firestore, en cambio, se usa con su SDK: no escribimos ninguna URL ni ningún fetch. doc genera el id en el teléfono, setDoc escribe primero en la caché local y sincroniza cuando hay red, y onSnapshot nos avisa cada cambio en tiempo real. Y la tercera pestaña es la excepción: borrar en Cloudinary exige una firma hecha con el API Secret. Por eso esa llamada la hace el Worker: arma los parámetros, los firma y recién ahí llama a image/destroy.»

---

### 14 · Firebase y Cloudinary se reparten la tarea (~45 s)
> *En escena: señalar el paquete azul que viaja de Cloudinary a Firebase con la etiqueta secure_url.*  
> *Teoría: Cada dato en su lugar: CDN para archivos, base documental para datos · Security Rules como contrato entre servicios*

«Acá se ve cómo trabajan juntos. Cloudinary recibe la foto y devuelve su enlace, la secure_url: es el punto azul que viaja hacia Firebase. Firestore guarda el gasto con ese enlace, y sus reglas solo aceptan URLs de Cloudinary, así que los dos servicios quedan atados por contrato. Después, el listado pide cada miniatura por URL a Cloudinary, y Firestore avisa en tiempo real cuando aparece un gasto nuevo. Ninguno hace el trabajo del otro: los archivos van a un CDN y los datos, a una base documental.»

---

### 15 · BaaS vs infraestructura propia: AWS o Cloudflare (~65 s)
> *En escena: señalar los logos de la izquierda (hoy) y los de la derecha (a escala) mientras se recorren las filas.*  
> *Teoría: De BaaS a infraestructura propia (AWS o Cloudflare) · Base relacional gestionada y sesiones del lado del servidor · Almacenamiento de objetos con enlaces firmados y colas de trabajo*

«A la izquierda queda lo que usamos hoy; a la derecha, adónde iríamos si ExpenseTracker tuviera que escalar. Los datos pasarían a una base relacional, PostgreSQL: en AWS sería RDS; en Cloudflare, D1 o un Postgres conectado con Hyperdrive. Las sesiones dejarían de ser anónimas: login y una sesión guardada en el servidor, atada a una cookie segura que se puede revocar. Las imágenes irían a un almacenamiento de objetos: S3 con CloudFront, o R2, que no cobra la salida de datos. Y el backend sería una API propia con colas para el OCR y la IA: Lambda con SQS, o Workers con Queues. ¿Cuál de las dos? AWS ofrece el catálogo completo y control de red, organizado por regiones. Cloudflare corre todo en el borde, cerca de cada usuario, y ya lo conocemos por el Worker. Las dos son más trabajo que un BaaS, pero el costo crece de forma predecible y los datos son nuestros.»

---

### 16 · Vibration API en cada acción (~40 s)
> *En escena: hacer clic en «Eliminado» y «Error» para hacer vibrar el teléfono 3D.*  
> *Teoría: Vibration API (navigator.vibrate) · Las pantallas no hablan directo con el sensor · Mejora progresiva en iOS/Safari*

«Como sensor elegimos la vibración, para confirmar acciones sin mirar la pantalla: guardar, borrar o un error se sienten distinto. Todos los botones pasan por un único punto que decide cómo vibrar, así que ninguna pantalla toca el sensor directo. Y acá aparece el límite de la PWA que comentamos: en iPhone, Safari no permite vibrar. No lo escondimos: el interruptor queda deshabilitado con una explicación y la app sigue funcionando. En React Native, esto habría andado en los dos sistemas.»

---

### 17 · Conclusión y cierre (~35 s)
> *En escena: mantener el QR visible durante la ronda de preguntas.*  
> *Teoría: No hay una tecnología superior: hay una que encaja con el problema*

«Para cerrar, la idea central de la cátedra: no hay una tecnología superior en todo, sino una que encaja mejor con el problema. Para una app de gestión de datos, en un contexto universitario, la PWA nos dio distribución por URL, deploy en segundos y una arquitectura web fácil de entender. Si mañana fuera un producto, sabemos qué cambiaríamos: Expo para la app y una infraestructura propia para los datos. Pueden escanear el QR y probarla ahora. Muchas gracias, quedamos abiertos a preguntas.»

---

## Preguntas posibles del tribunal y respuestas rápidas

### Método y plataformas

- **¿Por qué sprints y no entregar todo al final?**  
  Cada sprint deja un incremento que funciona y se publica (rama `STP1`…`STP4`, URL e informe). Las correcciones de uno entran en el siguiente y un error cuesta un sprint, no el cuatrimestre.
- **¿Por qué la cátedra empezó por React Native y no por la web?**  
  Con Expo Go se ve la app en el celular desde el primer día sin compilar. Después, al rehacer la misma app como PWA en STP2, las diferencias entre plataformas quedan a la vista: la consigna de STP2 dice que el objetivo es comparar, no declarar una ganadora.
- **¿Expo no puede exportar también a web?**  
  Sí, con React Native for Web, que traduce `View` y `Text` a elementos HTML. Pero agrega una capa de traducción, la consigna de STP2 pedía React + Vite, y perdemos lo que buscábamos: HTML y CSS directos, que se inspeccionan en el navegador.
- **¿Las actualizaciones OTA de Expo no son lo mismo que el Service Worker?**  
  Se parecen para el JavaScript, pero cualquier cambio nativo (un módulo nuevo, un permiso) exige un binario nuevo, firmado y revisado por la tienda. Además conviven versiones viejas instaladas, así que la API tiene que seguir siendo compatible con todas. En la PWA, todos abren la misma versión.
- **¿Qué firmas hacen falta en una app nativa?**  
  En Android, una keystore que firma cada versión (si se pierde, no se puede actualizar la app). En iOS, certificados y perfiles de aprovisionamiento ligados a una cuenta de desarrollador paga. Expo (EAS) puede gestionarlos, pero siguen existiendo.
- **¿Por qué no dejaron también la app de Expo en STP4?**  
  La consigna de STP4 evalúa un solo proyecto. Mantener dos bases sin trabajo nuevo en una de ellas es el costo que advierte la teoría (`−13.918` líneas al retirarla, commit `6a0e008`).

### Infraestructura y escala

- **¿Por qué Cloudflare Workers para publicar y no Firebase Hosting?**  
  Desde STP2 el Worker nos daba HTTPS, la publicación en cada push (Workers Builds) y un backend mínimo en el mismo lugar. En STP4 ese mismo Worker guarda los secretos.
- **¿Cuándo dejarían Firebase?**  
  Cuando el costo por lectura y escritura crezca con el uso, cuando hagan falta consultas relacionales (reportes por mes, por categoría y por usuario) o cuando necesitemos que los datos no dependan de un proveedor.
- **¿Qué base usarían y cómo la operarían?**  
  PostgreSQL gestionado (Amazon RDS o Aurora, o un Postgres administrado conectado desde Workers con Hyperdrive). Esquema con usuarios, gastos, categorías y comprobantes; migraciones versionadas, índices por usuario y fecha, backups automáticos y un pool de conexiones.
- **¿Cómo manejarían las sesiones?**  
  Login propio o con un proveedor de identidad (Cognito o un OIDC). Al iniciar sesión, el servidor crea una sesión, la guarda (Redis, KV o la propia base) y devuelve un identificador en una cookie `HttpOnly`, `Secure` y `SameSite`. Se puede revocar al instante. Si se usan JWT, que sean de vida corta y se renueven con un refresh token rotado.
- **¿Y las imágenes?**  
  Almacenamiento de objetos (S3 o R2) con subida por URL firmada que emite la API, un CDN adelante y un proceso en cola que genera las miniaturas. Así el binario nunca pasa por el servidor de la aplicación.
- **¿Qué diferencia hay entre un BaaS y un backend tradicional?**  
  En el tradicional escribimos y operamos el servidor (rutas, validación, permisos, base, despliegue). En un BaaS el servidor ya existe: el cliente usa un SDK o una API, la seguridad se declara en reglas y el proveedor escala y respalda. Se gana velocidad y se pierde control: pago por operación, modelo de datos impuesto y migración cara.
- **¿Por qué Cloudinary y no Firebase Storage, S3 o ImageKit?**  
  Subida unsigned desde el navegador, transformaciones por URL (`c_fill,w_144,h_144,q_auto,f_webp`) y CDN, todo en el plan gratuito sin tarjeta. Storage y S3 solo almacenan: las miniaturas necesitarían una Cloud Function o un Lambda. Los buckets nuevos de Firebase Storage piden el plan Blaze. ImageKit ofrece algo parecido; Cloudinary tenía más documentación y ejemplos con FormData.
- **¿Cómo se llama a la API de Cloudinary?**  
  `POST https://api.cloudinary.com/v1_1/<cloud_name>/image/upload` con `multipart/form-data` (`file` + `upload_preset`). Responde JSON con `secure_url`, `public_id`, `width`, `bytes`. Borrar es `POST .../image/destroy` con `public_id`, `timestamp`, `api_key` y `signature` = SHA-1 de los parámetros ordenados + API Secret (solo en el Worker).
- **¿Y a Firebase?**  
  Con el SDK modular (`firebase/firestore`): `doc`, `setDoc`, `updateDoc`, `deleteDoc` y `onSnapshot`. El SDK mantiene una conexión persistente, cachea en IndexedDB y sincroniza solo. El Worker, que no puede usar el SDK web, habla con la API REST de Firestore autenticado con una cuenta de servicio (JWT RS256).
- **¿Por qué React Native no puede usar CSS ni HTML?**  
  Porque no hay navegador: no existe DOM ni motor de CSS. El renderizador Fabric crea vistas del sistema operativo vía JSI, y el layout lo calcula Yoga, una implementación de Flexbox en C++ (con `flexDirection: 'column'` por defecto). React (el núcleo y la reconciliación) es el mismo; cambia el renderizador.
- **¿AWS o Cloudflare?**  
  Cloudflare si queremos seguir en el borde con lo que ya conocemos (Workers, R2, Queues, D1 o Hyperdrive). AWS si necesitamos el catálogo completo (RDS, Cognito, SQS, ECS) y más control de redes. Los dos cubren el caso; la decisión es de equipo y de costos.

### Seguridad y dispositivo

- **¿Cómo protegen las credenciales de Cloudinary y Workers AI?**  
  La PWA solo usa el Cloud Name y un Upload Preset *unsigned* (no da permisos destructivos). El `CLOUDINARY_API_SECRET` y la cuenta de servicio de Firebase viven únicamente como secretos del Worker (`wrangler secret put`).
- **¿Qué pasa si la IA falla o se agota la cuota?**  
  El Worker corta a los 10 s (15 s en el cliente) y aplica tope de 10 pedidos por minuto y US$ 0,50 por mes. Si falla, queda la lectura local de Tesseract marcada como *Revisar* y la persona puede editarla.
- **¿Qué pasa en iPhone con la vibración y con WebP?**  
  Safari iOS no implementa `navigator.vibrate()`: el interruptor queda deshabilitado con explicación sin romper el flujo. Si el navegador no puede exportar WebP desde el `<canvas>`, `encodeCanvas()` cae a JPEG y Cloudinary lo convierte en el servidor.

---

## Respaldo técnico (para preguntas)

### Datos reales del repositorio

| Dato | Valor real verificado | Fuente en `Programacion3` |
| --- | --- | --- |
| Sprints / commits | 4 sprints · **53 commits** (`13` STP1 · `+8` STP2 · `+8` STP3 · `+24` STP4) | `git rev-list` |
| Tests unitarios PWA | **76 / 76** pasando (`npm test`) | `pwa/tests/*.test.mjs` |
| Retiro de Expo en STP4 | **−13.918 líneas** (commit `6a0e008`) | `docs/informe-sprint-4.md` |
| Lighthouse Mobile (STP2) | Acc **100** · BP **100** · SEO **91** · Perf **69** | `docs/informe-sprint-2.md` |
| Cámara guiada | Cada **200 ms**: brillo `≥ 75`, reflejo `≤ 12 %`, laplaciano `≥ 150`, quietud `≤ 14` → dispara a los **0,9 s** | `DISPOSITIVOS.md` / `imageQuality.js` |
| Compresión WebP | `<canvas>` máx. **1200 px**, calidad **0,6** (`64 KB → 21 KB` en demo; `128 KB → 18 KB` en producción; miniaturas `144×144` de `1,5 KB`) | `paso-2.html` / `DISPOSITIVOS.md` |
| OCR + IA | Tesseract **LSTM** (umbral **80**). Lectura real 28/11 (*D AMORE* `$ 11.700`): OCR **65** → IA `clairic-flash` en **1,8 s**, **1.725 tokens** (~**16 neuronas**). Optimización 4 → 2 pasadas: **39,2 → 20,4 neuronas** (~**490 lecturas/día** gratis, tope **US$ 0,50/mes**, **10 req/min**) | `pwa/docs/lectura-de-tickets.md` |
| Sensor (Vibration API) | **14 variaciones en uso + 6 de laboratorio**, listener global `useButtonVibration` con `data-vibration` | `DISPOSITIVOS.md` |
| Cola offline | IndexedDB (`receiptQueue.js`), hasta **8 reintentos** | `DISPOSITIVOS.md` |
| URL pública | `https://expense-tracker-pwa-stp4.nicotrib699.workers.dev` | `README.md` |

### Recorrido técnico de las peticiones (diapositiva 10)

Cada fila es un salto que el diagrama isométrico anima. Azul = pedido, celeste = respuesta.

| Flujo | Recorrido | Datos clave | Código en `Programacion3/pwa` |
| --- | --- | --- | --- |
| **Detectar ticket** | PWA → Tesseract → PWA → Worker → Firebase → Workers AI → Worker → PWA | OCR local con umbral **80** (ticket gastado: **67**). `POST /api/receipts/read`: JPEG ≤ **1 MiB**, ≤ **720 × 2560 px**, ID token **RS256**. Cuota **10/min** y **US$ 0,50/mes** antes de llamar al modelo. Corte **10 s** en Worker (**15 s** en cliente). Real: **1,8 s**, **1.725 tokens** | `worker/read-receipt/`, `worker/quota/` |
| **Guardar gasto** | PWA → Cloudinary → PWA → IndexedDB → Firestore → PWA | Upload *unsigned* directo (WebP **~18 KB**), el Worker no participa. `doc()` genera el id en el cliente; `setDoc` escribe en la caché y `onSnapshot` pinta antes de confirmar (*latency compensation*) | `useSaveExpense.js`, `ExpensesContext.jsx`, `cloudinary.js` |
| **Sin conexión** | PWA → IndexedDB → (online) Cloudinary → IndexedDB → Firestore → PWA | Blob en la cola `expensetracker-receipts`; al evento `online` sube y hace `updateDoc(receiptUrl)`. Hasta **8 intentos**; los errores de red frenan la cola sin gastar intentos. Si el gasto se borró, la foto se descarta tras **60 s** de gracia | `receiptQueue.js`, `useReceiptQueue.js` |
| **Borrar comprobante** | PWA → Firestore · PWA → Worker → Firestore → Cloudinary → Worker → PWA | `deleteDoc` + tarea `delete` en la cola. `POST /api/receipts/delete`: consulta con `limit 1`; **409** si la URL sigue en uso; si no, `destroy` firmado **SHA-1** con el API Secret | `worker/delete-receipt/` |

### Detalles que salieron del guion oral

- **Service Worker:** modo `'prompt'` con `applyWhenIdle()`: la versión nueva espera a que nadie esté cargando un gasto antes de recargar (commit `7835845`).
- **Capas:** ninguna pantalla habla directo con Firebase, Cloudinary ni `navigator.vibrate`; todo pasa por hooks, `ExpensesContext` y servicios (`cloudinary.js`, `vibration.js`, `firebase.js`, `receiptQueue.js`).
- **Incidente del 28/11:** toda variable `VITE_` se incrusta en el bundle público; desde `8b15594`, cuotas, validaciones y secretos viven solo en el Worker.
- **Binarización:** umbral adaptativo de Bradley antes de Tesseract; ticket nítido **90/100**, gastado **67/100**.
- **Patrones de vibración:** Guardado `[100]`, Eliminado `[80, 80, 80]`, Error `[60, 40, 60, 40, 60]`.

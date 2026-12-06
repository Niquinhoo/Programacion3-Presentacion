# Guion oral de exposición — ExpenseTracker (Programación III · UNViMe)

Duración estimada: **~11 minutos** (11 diapositivas, con 5 pasos en el escáner y 4 flujos de red en el diagrama isométrico).  
Atajos en vivo: `←` / `→` o `PageUp` / `PageDown` para avanzar, **`N`** para abrir o cerrar este guion en pantalla, **`Ventana aparte ↗`** para abrir `?presenter=1` en el monitor del expositor.

---

## Tabla de datos reales (respaldo del repositorio)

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

---

## Recorrido técnico de las peticiones (diapositiva 08)

Cada fila es un salto que el diagrama isométrico anima. Azul = pedido, celeste = respuesta.

| Flujo | Recorrido | Datos clave | Código en `Programacion3/pwa` |
| --- | --- | --- | --- |
| **Detectar ticket** | PWA → Tesseract → PWA → Worker → Firebase → Workers AI → Worker → PWA | OCR local con umbral **80** (ticket gastado: **67**). `POST /api/receipts/read`: JPEG ≤ **1 MiB**, ≤ **720 × 2560 px**, ID token **RS256**. Cuota **10/min** y **US$ 0,50/mes** antes de llamar al modelo. Corte **10 s** en Worker (**15 s** en cliente). Real: **1,8 s**, **1.725 tokens** | `worker/read-receipt/`, `worker/quota/` |
| **Guardar gasto** | PWA → Cloudinary → PWA → IndexedDB → Firestore → PWA | Upload *unsigned* directo (WebP **~18 KB**), el Worker no participa. `doc()` genera el id en el cliente; `setDoc` escribe en la caché y `onSnapshot` pinta antes de confirmar | `useSaveExpense.js`, `ExpensesContext.jsx`, `cloudinary.js` |
| **Sin conexión** | PWA → IndexedDB → (online) Cloudinary → IndexedDB → Firestore → PWA | Blob en la cola `expensetracker-receipts`; al evento `online` sube y hace `updateDoc(receiptUrl)`. Hasta **8 intentos**; los errores de red frenan la cola sin gastar intentos. Si el gasto se borró, la foto se descarta tras **60 s** de gracia | `receiptQueue.js`, `useReceiptQueue.js` |
| **Borrar comprobante** | PWA → Firestore · PWA → Worker → Firestore → Cloudinary → Worker → PWA | `deleteDoc` + tarea `delete` en la cola. `POST /api/receipts/delete`: consulta con `limit 1`; **409** si la URL sigue en uso; si no, `destroy` firmado **SHA-1** con el API Secret | `worker/delete-receipt/` |

---

## Guion diapositiva por diapositiva

### 01 · Portada — `ExpenseTracker` (~40 s)
> *En escena: el teléfono gira hacia la portada mostrando el video real de la PWA.*

«Hola. Hoy presentamos **ExpenseTracker**, el proyecto que construimos durante los cuatro sprints de Programación III en la UNViMe. Arrancó como una app de registro de gastos en pesos argentinos y evolucionó a lo largo de **53 commits** y **76 pruebas automatizadas** hasta convertirse en una Progressive Web App desplegada en Cloudflare Workers, con cámara guiada, lectura de tickets por OCR e inteligencia artificial, comprobantes en Cloudinary y respuesta háptica con Vibration API.»

---

### 02 · Evolución — `De prototipo a PWA completa` (~55 s)
> *En escena: el teléfono cruza a la izquierda mostrando el dorso.*

«El recorrido resume las decisiones del cuatrimestre. En el **Sprint 1** partimos con Expo y React Native (13 commits) sobre datos en memoria. En el **Sprint 2** sumamos la PWA en React y Vite con D1 y Cache API, logrando **100** en Accesibilidad y Best Practices en Lighthouse. En el **Sprint 3** unificamos ambas apps bajo un mismo Context y Cloud Firestore en tiempo real con caché en IndexedDB. Ya en el **Sprint 4**, la consigna pedía elegir un proyecto: nos quedamos con la PWA y retiramos Expo (**−13.918 líneas**) porque la teoría advierte que mantener dos bases sin trabajo nuevo en una de ellas multiplica el costo sin aportar valor.»

---

### 03 · Comparativa — `React PWA vs React Native` (~60 s)
> *En escena: el teléfono PWA queda a la izquierda con barra de navegador y el teléfono React Native aparece a la derecha como app nativa.*

«Acá comparamos qué podés hacer en la práctica con cada camino, sin entrar en código. A la izquierda está nuestra **PWA** corriendo dentro del navegador móvil: entrás por una URL HTTPS, se instala sin pasar por tiendas y cada cambio llega al instante, corriendo en celular y escritorio con una sola base. A la derecha, **React Native** corre fuera del navegador como app nativa del sistema: te da acceso total al hardware en iOS y Android —hápticos ricos, Bluetooth, NFC o tareas pesadas en segundo plano—, a cambio de compilar binarios y pasar por App Store o Play Store. Con el mismo conocimiento de React elegimos la PWA porque distribuir por URL y controlar la cámara pesó más que los hápticos en iPhone.»

---

### 04 · Plataforma — `Los 3 pilares de la PWA` (~55 s)
> *En escena: el teléfono vuelve a la izquierda.*

«Elegimos la PWA para el Sprint 4 apoyándonos en los tres pilares de *La Web como Plataforma Abierta*. Primero, el **Web App Manifest** permite instalarla en modo `standalone` sin pasar por tiendas ni revisiones. Segundo, el **Service Worker** bajo **HTTPS** hace de proxy *offline-first*; incluso configuramos `registerType: 'prompt'` con `applyWhenIdle()` para evitar que una actualización automática recargue la app mientras la persona está fotografiando un ticket. Tercero, las APIs web estándar con **mejora progresiva**: si un navegador como Safari iOS no soporta vibración, la app degrada elegante y sigue siendo 100 % útil.»

---

### 05 · Captura — `Cámara guiada y permisos` (~55 s)
> *En escena: código real del proyecto (`imageQuality.js`, `useFrameAnalysis.js`, `useCamera.js`) a la izquierda y la mano sosteniendo el teléfono con la grabación real de la cámara frente al ticket.*

«En *Cámara y Captura Multimedia* la teoría plantea una pregunta clave: *¿alcanza con delegar la foto al sistema o necesitamos controlar el proceso?* Como queríamos leer el ticket con OCR, no nos servía una foto borrosa o con reflejo: usamos `getUserMedia()` dentro de la app. Respetamos el ciclo de vida del permiso pidiéndolo *just-in-time* al tocar "Escanear ticket", mostrando antes un *Pre-Permission Dialog* propio y dejando cámara del sistema, galería y carga manual como degradación elegante si se deniega. Cada **200 ms** analizamos brillo (≥ 75), reflejo (≤ 12 %), nitidez por varianza del laplaciano (≥ 150) y quietud (≤ 14); tras **0,9 s** estables dispara sola.»

---

### 06 · Inferencia — `OCR local y respaldo con IA` (~60 s)
> *En escena: el teléfono se acuesta y la red neuronal 3D flota arriba.*

«Para leer el comprobante combinamos procesamiento local y nube. Primero corre **Tesseract.js** en español directamente en el teléfono, usando una red neuronal **LSTM** que recorre cada renglón como secuencia de píxeles tras binarizar con umbral adaptativo de Bradley: es gratis y anda sin internet. Si la confianza es menor a **80** o falta el total, recién ahí el Worker consulta Workers AI (`clairic-flash`). En las mediciones reales del 28 de noviembre, al unificar los campos en *"total + objeto"* bajamos el consumo de **39,2 a 20,4 neuronas** por lectura (unas **490 lecturas gratis por día**), con un corte de 10 segundos y tope de **US$ 0,50** mensual.»

---

### 07 · Demo guiada — `Escanear un comprobante` (5 pasos, ~2 min)
> *Usar `→` cinco veces para mostrar los 5 clips reales de HyperFrames en el teléfono.*

1. **Cámara guiada:** «Al abrir el escáner, `useFrameAnalysis` evalúa luz, reflejos, nitidez laplaciana y movimiento cada 200 ms. Con los cuatro indicadores en verde durante 0,9 s seguidos, el obturador dispara solo y recorta únicamente el recuadro del ticket (389 × 740 px).»
2. **Optimizar a WebP:** «Sin librerías externas, redibujamos en `<canvas>` hasta 1200 px y exportamos con `canvas.toBlob` en WebP calidad 0,6 (respaldo JPEG en Safari). En la toma real bajamos de **64 KB a 21 KB (−67 %)**, y en producción de **128 KB a 18 KB**.»
3. **OCR local (LSTM):** «La foto pasa a escala de grises y umbral adaptativo de Bradley. Tesseract.js con su red LSTM lee renglón por renglón en el navegador, gratis y sin red. En un ticket nítido logra **90/100** de confianza y completa comercio, total y categoría.»
4. **IA si duda:** «Con un ticket gastado desde galería, Tesseract dio **67** (< 80). La PWA envía el JPEG con token anónimo RS256 al Worker, que aplica el límite de 10/min y el tope de US$ 0,50 antes de llamar al modelo. Si vence el timeout o no hay sesión, degrada marcando los campos **REVISAR**: la persona siempre confirma.»
5. **Cloudinary + Firestore:** «Como Firestore tiene límite de 1 MiB y no guarda binarios, el WebP sube a Cloudinary con un *Upload Preset unsigned*, y Firestore guarda solo los datos y `receiptUrl` en tiempo real. El listado pide miniaturas `144×144` WebP de apenas **1,5 KB**.»

---

### 08 · Red — `Cómo viajan las peticiones` (4 flujos, ~2 min)
> *En escena: diagrama isométrico con tres zonas (Teléfono, Borde · Cloudflare, Nube) y el teléfono como origen. Usar `→` para cambiar de flujo; dejar que el paquete complete una vuelta en cada uno.*

«Esta diapositiva muestra la red por dentro. El diagrama tiene tres zonas: el teléfono, donde corren la PWA, Tesseract e IndexedDB; el borde de Cloudflare, con nuestro Worker y Workers AI; y la nube, con Firebase y Cloudinary. En azul viaja el pedido y en celeste vuelve la respuesta.»

1. **Detectar ticket (IA):** «La foto en WebP de 1200 px se lee primero en el propio teléfono con Tesseract: cero red y cero costo. Si la confianza baja de **80** —en el ticket gastado dio **67**— la PWA hace un `POST /api/receipts/read` con un JPEG de 720p (máximo **1 MiB**) y el ID token anónimo de Firebase. El Worker corta en el primer control que falla: verifica la firma **RS256**, valida la imagen, reserva cuota en Firestore (**10/min**, tope **US$ 0,50**) y recién ahí llama a `clairic-flash` con corte de **10 s**. Respondió en **1,8 s** con **1.725 tokens**. La persona siempre confirma.»
2. **Guardar gasto:** «La foto no pasa por nuestro servidor: va directo a Cloudinary con un *Upload Preset unsigned*, unos **18 KB**, y vuelve la `secure_url`. `setDoc` genera el id en el cliente y escribe primero en la caché de IndexedDB: `onSnapshot` pinta el gasto antes de que Firestore confirme. Es *latency compensation*.»
3. **Sin conexión:** «Sin red, el gasto se guarda igual en la caché y el Blob queda en nuestra cola de IndexedDB, que sobrevive al cierre de la PWA. Con el evento `online` la cola sube la foto y completa `receiptUrl` con `updateDoc`. Hasta **8 intentos**, y si el error es de red frena sin gastarlos.»
4. **Borrar comprobante:** «Borrar la imagen exige el API Secret, que nunca llega al navegador: la PWA llama a `/api/receipts/delete` y firma el Worker con **SHA-1**. Antes consulta Firestore con `limit 1`: si algún gasto todavía usa la URL responde **409** y no borra nada.»

---

### 09 · Arquitectura — `Capas limpias y borde seguro` (~55 s)
> *En escena: el teléfono cruza a la izquierda.*

«En arquitectura respetamos tres capas estrictas: ninguna pantalla llama directo a Firebase, Cloudinary o `navigator.vibrate`; todo pasa por hooks, el `ExpensesContext` y servicios aislados. Para lograr *offline-first* completo, Firestore cachea los documentos en IndexedDB y nuestra `receiptQueue` guarda ahí mismo los Blobs pendientes con hasta **8 reintentos** al evento `online`. Además, el Worker firma en el servidor el borrado SHA-1 en Cloudinary verificando antes con Firestore que el comprobante sea huérfano (**409** si sigue en uso). Y aprendimos con el incidente del 28 de noviembre que toda variable `VITE_` se incrusta en el bundle público: hoy los secretos viven solo en el Worker.»

---

### 10 · Sensor — `Vibration API en cada acción` (~50 s)
> *En escena: hacer clic en «Eliminado» y «Error» para hacer vibrar al teléfono 3D.*

«Como sensor del Sprint 4 elegimos la **Vibration API** para confirmar acciones sin depender de mirar la pantalla. Implementamos **14 variaciones en uso más 6 de laboratorio** en Ajustes, controladas por un único listener global en el layout que lee el atributo `data-vibration` de cada botón. Al tocar cualquiera de estos patrones acá en pantalla, ven al teléfono 3D vibrar exactamente con el ritmo real en milisegundos —como Guardado `[100]`, Eliminado `[80, 80, 80]` o Error `[60, 40, 60, 40, 60]`—. Como Safari iOS no implementa `navigator.vibrate`, aplicamos mejora progresiva deshabilitando el interruptor con aviso explicativo.»

---

### 11 · Cierre — `¿Preguntas?` (~35 s)
> *En escena: giro completo final y QR listo para escanear.*

«Para cerrar, la conclusión coincide exactamente con la teoría de la cátedra: no existe una tecnología móvil superior en todo, sino una que encaja mejor con los requisitos. Para ExpenseTracker —una app de gestión de datos donde distribuir por URL sin tiendas y controlar la cámara con `getUserMedia()` pesó más que el soporte háptico en iOS—, la PWA fue la decisión más sólida. Pueden escanear el QR para probarla en vivo en Cloudflare Workers. Muchas gracias.»

---

## Posibles preguntas del tribunal y respuestas rápidas

- **¿Por qué no dejaron también la app de Expo en STP4?**  
  La consigna de STP4 evalúa un solo proyecto elegido. Mantener dos bases de código sin trabajo nuevo en una de ellas es exactamente el costo que advierte la teoría (`−13.918` líneas al retirarla).
- **¿Cómo protegen las credenciales de Cloudinary y Workers AI?**  
  La PWA solo usa el Cloud Name y un Upload Preset *unsigned* (no da permisos destructivos). El `CLOUDINARY_API_SECRET` y la cuenta de servicio de Firebase viven únicamente como secretos del Worker (`wrangler secret put`).
- **¿Qué pasa si la IA falla o se agota la cuota?**  
  El Worker corta a los 10 s (`AbortSignal.timeout(15000)` en cliente) y aplica tope de 10 req/min y US$ 0,50/mes. Si falla, el usuario conserva la lectura local de Tesseract marcada como *Revisar* y puede editar manualmente: degradación elegante.
- **¿Qué pasa en iPhone con la vibración y con WebP?**  
  Safari iOS no implementa `navigator.vibrate()`: el interruptor queda deshabilitado con explicación sin romper el flujo. Para `<canvas>.toBlob('image/webp')`, si el navegador no soporta WebP, `encodeCanvas()` cae a JPEG y el preset de Cloudinary lo convierte a WebP en el servidor.

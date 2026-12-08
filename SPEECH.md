# Guion oral de exposición — ExpenseTracker (Programación III · UNViMe)

Duración estimada: **~10 minutos** (11 diapositivas, con 5 pasos en el escáner y 4 flujos de red en el diagrama isométrico).  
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

### 01 · Portada — `ExpenseTracker` (~35 s)
> *En escena: el teléfono gira hacia la portada mostrando el video real de la PWA.*

«Hola. Hoy presentamos **ExpenseTracker**, el proyecto que construimos durante los cuatro sprints de Programación III en la UNViMe. Arrancó como una app simple para anotar gastos en pesos argentinos y, a lo largo de **53 commits** y **76 tests unitarios**, evolucionó en una PWA desplegada en Cloudflare Workers con cámara guiada, OCR con respaldo de IA, comprobantes en Cloudinary y respuesta háptica.»

---

### 02 · Evolución — `De prototipo a PWA completa` (~50 s)
> *En escena: el teléfono cruza a la izquierda mostrando el dorso.*

«Este recorrido resume nuestras decisiones del cuatrimestre. En el **Sprint 1** arrancamos con Expo y React Native en 13 commits con datos en memoria. En el **Sprint 2** sumamos la PWA con React, Vite, D1 y Cache API, logrando **100** en Accesibilidad y Best Practices en Lighthouse. En el **Sprint 3** unificamos ambas apps bajo el mismo Context y Firestore en tiempo real con caché en IndexedDB. Y en el **Sprint 4** elegimos la PWA y retiramos Expo —**13.918 líneas menos**— porque sostener dos bases sin trabajo nuevo en una de ellas multiplica el costo sin sumar valor.»

---

### 03 · Comparativa — `React PWA vs React Native` (~55 s)
> *En escena: el teléfono PWA queda a la izquierda con barra de navegador y el teléfono React Native aparece a la derecha como app nativa.*

«Acá comparamos qué podés hacer en la práctica con cada enfoque. A la izquierda está nuestra **PWA** dentro del navegador móvil: entrás por una URL HTTPS, se instala al instante sin pasar por tiendas y corre en celular y escritorio con una sola base. A la derecha, **React Native** corre como app nativa del sistema y te abre acceso total al hardware en iOS y Android —hápticos ricos, Bluetooth, NFC o tareas pesadas en segundo plano—, a cambio de compilar binarios y pasar por App Store o Play Store. Con el mismo conocimiento de React elegimos la PWA porque distribuir por URL y controlar la cámara pesó más que los hápticos en iPhone.»

---

### 04 · Plataforma — `Los 3 pilares de la PWA` (~50 s)
> *En escena: el teléfono vuelve a la izquierda.*

«Sostuvimos la PWA en los tres pilares de *La Web como Plataforma Abierta*. Primero, el **Web App Manifest** con íconos 192 y 512 maskable permite instalarla en modo `standalone` directo desde una URL. Segundo, el **Service Worker** bajo **HTTPS** sigue el ciclo `register → install → activate` como proxy *offline-first*; lo configuramos en modo `'prompt'` con `applyWhenIdle()` para que nunca recargue la app mientras alguien saca una foto. Tercero, las APIs web con **mejora progresiva**: si un navegador como Safari en iOS no soporta vibración, la app degrada sin romperse.»

---

### 05 · Captura — `Cámara guiada y permisos` (~55 s)
> *En escena: código real del proyecto (`imageQuality.js`, `useFrameAnalysis.js`, `useCamera.js`) a la izquierda y la mano sosteniendo el teléfono con la grabación real de la cámara frente al ticket.*

«En *Cámara y Captura Multimedia* la teoría pregunta si alcanza con delegar la foto al sistema o si conviene controlar la captura. Como necesitábamos leer tickets con OCR, una foto borrosa o con reflejo no servía: usamos `getUserMedia()` dentro de la app. Pedimos el permiso *just-in-time* al tocar "Escanear ticket", pasando antes por un *Pre-Permission Dialog* propio y dejando cámara del sistema, galería y carga manual como respaldo si lo deniegan. Cada **200 ms** medimos brillo ≥ 75, reflejo ≤ 12 %, nitidez por varianza del laplaciano ≥ 150 y quietud ≤ 14; con **0,9 s** estables dispara sola.»

---

### 06 · Inferencia — `OCR local y respaldo con IA` (~55 s)
> *En escena: el teléfono se acuesta y la red neuronal 3D flota arriba.*

«Para leer el comprobante combinamos procesamiento local y nube. Primero corre **Tesseract.js** en español directo en el teléfono, con una red **LSTM** que recorre cada renglón tras binarizar con umbral adaptativo de Bradley: es gratis y anda sin red. Solo si la confianza baja de **80** o falta el total, el Worker consulta Workers AI con el modelo `clairic-flash`. En nuestra medición real del 28 de noviembre sobre un ticket *D AMORE* de **$ 11.700**, al agrupar los campos en dos pasadas bajamos de **39,2 a 20,4 neuronas** por ticket —unas **490 lecturas gratis por día**—, con corte a los 10 segundos y tope de **US$ 0,50** mensual.»

---

### 07 · Demo guiada — `Escanear un comprobante` (5 pasos, ~105 s)
> *Usar `→` cinco veces para mostrar los 5 clips reales de HyperFrames en el teléfono.*

1. **Cámara guiada:** «Paso 1, cámara guiada. Al abrir el escáner, `useFrameAnalysis` evalúa luz, reflejos, nitidez laplaciana y movimiento cada 200 ms. Cuando los cuatro indicadores pasan a verde durante 0,9 segundos seguidos, dispara solo y recorta únicamente el área del ticket, 389 por 740 píxeles en la prueba.»
2. **Optimizar a WebP:** «Paso 2, optimización local antes de subir. Sin librerías externas, redibujamos en un `<canvas>` hasta 1200 px de ancho y exportamos a WebP calidad 0,6, con respaldo JPEG en Safari. En la demo bajamos de **64 KB a 21 KB (−67 %)** y en producción llegamos de **128 KB a 18 KB**.»
3. **OCR local (LSTM):** «Paso 3, OCR local. La foto pasa a escala de grises y umbral adaptativo de Bradley para limpiar sombras. Tesseract.js lee renglón por renglón en el navegador, gratis y sin conexión: en un ticket nítido logra **90/100** de confianza y completa comercio, total y categoría.»
4. **IA si duda:** «Paso 4, respaldo con IA si duda. En un ticket gastado desde galería, Tesseract dio **67** de confianza, por debajo del umbral de 80. Ahí entra la IA de respaldo; y si falla la red o vence el tiempo, degrada mostrando la lectura local marcada como **REVISAR**. Nunca guardamos a ciegas: la persona siempre confirma.»
5. **Cloudinary + Firestore:** «Paso 5, almacenamiento desacoplado. Como Firestore tiene límite de 1 MiB y no está pensado para binarios, el WebP va a Cloudinary y Firestore guarda solo los datos y la URL en tiempo real. Después el listado pide miniaturas `144×144` en WebP de apenas **1,5 KB**.»

---

### 08 · Red — `Cómo viajan las peticiones` (4 flujos, ~100 s)
> *En escena: diagrama isométrico con tres zonas (Teléfono, Borde · Cloudflare, Nube) y el teléfono como origen. Usar `→` para cambiar de flujo; dejar que el paquete complete una vuelta en cada uno.*

«Ahora vemos la red por dentro. El diagrama tiene tres zonas: el teléfono con la PWA, Tesseract e IndexedDB; el borde de Cloudflare con nuestro Worker y Workers AI; y la nube con Firebase y Cloudinary. En azul viaja cada pedido y en celeste vuelve la respuesta. Recorramos los cuatro flujos.»

1. **Detectar ticket (IA):** «Flujo 1, detectar ticket. Si el OCR local duda por debajo de **80**, la PWA hace un `POST /api/receipts/read` con un JPEG 720p de hasta **1 MiB** y el ID token anónimo de Firebase. El Worker corta en el primer control que falla: verifica la firma **RS256**, valida la imagen, reserva cuota en Firestore (**10/min** y tope de **US$ 0,50** mensual) y recién ahí llama a `clairic-flash` con corte de **10 s**. En la medición real respondió en **1,8 s** con **1.725 tokens**.»
2. **Guardar gasto:** «Flujo 2, guardar gasto. Acá el binario no pasa por el Worker: sube directo del teléfono a Cloudinary con un *Upload Preset unsigned* (**~18 KB**) y devuelve la `secure_url`. Después `setDoc` genera el id en el cliente y escribe primero en la caché local de IndexedDB, así que `onSnapshot` pinta el gasto al instante antes de confirmar con el servidor: eso es *latency compensation*.»
3. **Sin conexión:** «Flujo 3, sin conexión. Si se corta internet, el gasto igual queda en la caché de Firestore y el Blob de la foto espera en nuestra cola persistente de IndexedDB, aunque se cierre la app. Cuando vuelve el evento `online`, la cola sube la foto a Cloudinary y completa `receiptUrl` con `updateDoc`: reintenta hasta **8 veces** y frena sin gastar intentos si falla la red.»
4. **Borrar comprobante:** «Flujo 4, borrar comprobante. Eliminar el gasto es un `deleteDoc`, pero borrar la imagen en Cloudinary pide el API Secret y ese dato nunca puede llegar al navegador. Por eso la PWA llama a `/api/receipts/delete`: el Worker consulta Firestore con `limit 1`, devuelve **409** si algún gasto todavía usa la URL y, solo si quedó huérfana, firma el borrado con **SHA-1**.»

---

### 09 · Arquitectura — `Capas limpias y borde seguro` (~45 s)
> *En escena: el teléfono cruza a la izquierda.*

«Para ordenar todo ese tráfico aplicamos tres capas estrictas: ninguna pantalla habla directo con Firebase, Cloudinary o `navigator.vibrate`; todo pasa por hooks, el `ExpensesContext` y servicios aislados. Eso nos permitió sostener el esquema *offline-first* doble —documentos cacheados y cola persistente de fotos— sin ensuciar la interfaz. Y en el borde aplicamos una lección real del incidente del 28 de noviembre: cualquier variable `VITE_` se incrusta en el bundle público, así que hoy cuotas, validaciones y secretos viven únicamente en el Worker.»

---

### 10 · Sensor — `Vibration API en cada acción` (~45 s)
> *En escena: hacer clic en «Eliminado» y «Error» para hacer vibrar al teléfono 3D.*

«Como sensor del Sprint 4 elegimos la **Vibration API** para confirmar acciones sin mirar la pantalla. Implementamos **14 variaciones en uso más 6 de laboratorio** en Ajustes, controladas por un único listener global que lee `data-vibration` en cada botón. Al tocar un patrón acá, ven al teléfono 3D vibrar con el ritmo real en milisegundos —como Guardado `[100]`, Eliminado `[80, 80, 80]` o Error `[60, 40, 60, 40, 60]`—. Como Safari iOS no implementa `navigator.vibrate`, el interruptor se deshabilita con aviso explicativo.»

---

### 11 · Cierre — `¿Preguntas?` (~30 s)
> *En escena: giro completo final y QR listo para escanear.*

«Para cerrar, volvemos a la idea central de la cátedra: no hay una tecnología móvil superior en todo, sino una que encaja mejor con el problema. Para ExpenseTracker, distribuir por URL sin tiendas y controlar la cámara con `getUserMedia()` definió que la PWA fuera la decisión más sólida. Pueden escanear el QR para probarla en vivo en Cloudflare Workers. Muchas gracias, quedamos abiertos a preguntas.»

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

# Resumen de Estudio — ExpenseTracker (Programación III · UNViMe)

Guía de estudio aplicada al proyecto real (**rama `STP4`** de [Programacion-3](https://github.com/Niquinhoo/Programacion-3/tree/STP4)) y alineada con el guion de las 17 diapositivas de [SPEECH.md](SPEECH.md) y [SPEECH-TEORIA.md](SPEECH-TEORIA.md).

> [!TIP]
> **Idea rectora de toda la exposición:** no existe una tecnología "mejor" en abstracto, sino una que encaja mejor con los **requisitos, el contexto y las restricciones** del problema. Cada decisión de **ExpenseTracker** se defiende conectando teoría + evidencia de código.

---

## 0. Mapa general del proyecto y evolución (STP1 → STP4)

### ¿Por qué una app de gastos?
Es un dominio que todo el mundo entiende (no distrae) y escala de forma natural con cada tema de la cátedra: UI y navegación → plataforma web/PWA → estado global y persistencia offline → hardware del dispositivo, almacenamiento en la nube y seguridad en servidor. Además, la cátedra clasifica a las **apps de gestión de datos** como el terreno donde más se debate entre nativo y PWA.

### Evolución por sprints
| Sprint | Qué se construyó | Qué demostró / qué aportó |
| --- | --- | --- |
| **STP1** | App móvil en **React Native + Expo** | Componentes, navegación nativa y prueba instantánea en celular con **Expo Go** sin compilar binarios. |
| **STP2** | La misma app reescrita como **PWA (React + Vite)** + API REST en **Cloudflare Worker + D1** | Comparativa real mano a mano (sin declarar ganadora); despliegue inmediato por URL. |
| **STP3** | Estado global con **React Context** + persistencia en **Cloud Firestore** (en ambas apps) | Mismo backend BaaS alimentando dos clientes distintos; offline-first con caché local. |
| **STP4** | **Solo PWA** (se retiró Expo: `−13.918` líneas) + **Cámara guiada**, **OCR local (Tesseract)** + **Workers AI**, **Cloudinary** y **Vibration API** | Consigna de proyecto único: mantener dos bases sin trabajo nuevo en una es justo el costo que advierte la teoría. |

### Stack real verificado en `STP4` ([package.json](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/package.json), [wrangler.jsonc](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/wrangler.jsonc))
- **Frontend PWA:** React `19.3`, React Router `7.18`, Vite `8.3`, `vite-plugin-pwa 2.0` (Workbox).
- **Datos y Auth:** Firebase SDK modular `13.4` (`firebase/firestore` + `firebase/auth` anónima bajo demanda).
- **Hardware y ML en cliente:** `getUserMedia()`, `<canvas>` (optimización a WebP), `tesseract.js 7` (LSTM en navegador), `navigator.vibrate()`.
- **Media en la nube:** **Cloudinary** (subida *unsigned* REST + transformaciones por URL + CDN).
- **Borde / Servidor mínimo:** **Cloudflare Workers** (`@cloudflare/vite-plugin` + `wrangler`) sirviendo los assets estáticos de la SPA y solo **2 rutas `/api/*`** (`/api/receipts/read` con **Workers AI** y `/api/receipts/delete` para borrado firmado en Cloudinary).

### Arquitectura general en `STP4`

```mermaid
flowchart LR
  subgraph Client["Teléfono · PWA React (Navegador)"]
    UI["Vistas JSX (pages / components)"]
    Hooks["Hooks / Context (ExpensesContext + useReceiptQueue)"]
    Local["IndexedDB: caché Firestore + cola fotos + modelo Tesseract"]
    UI --> Hooks
    Hooks --> Local
  end

  subgraph Edge["Cloudflare Edge (Worker mínimo)"]
    Assets["Assets estáticos SPA (HTML/JS/CSS)"]
    R1["POST /api/receipts/read (Auth RS256 + Cuota + Workers AI)"]
    R2["POST /api/receipts/delete (Check Firestore + firma SHA-1)"]
  end

  subgraph Cloud["Servicios BaaS / SaaS"]
    FS["Cloud Firestore (documentos + Security Rules)"]
    CL["Cloudinary (imágenes WebP + CDN + transformaciones URL)"]
  end

  Client -- "1. Carga app / SW" --> Assets
  Hooks -- "2. SDK Firestore (onSnapshot / setDoc)" --> FS
  Hooks -- "3. REST FormData unsigned (subida)" --> CL
  Hooks -- "4. IA si OCR < 80" --> R1
  Hooks -- "5. Borrar foto huérfana" --> R2
  R1 -- "Verifica cuota (REST)" --> FS
  R2 -- "Verifica si sigue en uso (REST)" --> FS
  R2 -- "POST image/destroy firmado" --> CL
```

> [!IMPORTANT]
> **Arquitectura por capas en el código ([arquitectura.md](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/docs/arquitectura.md)):** una capa solo llama a la de abajo. Ningún componente `.jsx` llama directo a Firebase, Cloudinary, IndexedDB ni `navigator.vibrate()`: todo pasa por hooks, `ExpensesContext` y `pwa/src/services/`. En el Worker se repite el patrón: `entry.js → router → controllers → middlewares / services`.

---

## 1. React Native y Expo (y por qué Expo ≠ Vite)

### Teoría clave
- **Mapa de 4 familias móviles (cátedra):**
  1. **Nativo puro (Swift / Kotlin):** máximo rendimiento y hardware, pero dos bases de código. *(Caso 2026: Shopify volvió a nativo argumentando que los agentes de IA abarataron mantener dos bases → la decisión también es de negocio).*
  2. **Híbrido (Cordova / Ionic):** HTML/CSS dentro de una **WebView**; sufre en animaciones y listas largas.
  3. **Cross-platform nativo (React Native / Flutter):** ~80–90 % código compartido y rendimiento cercano al nativo.
  4. **PWA:** 100 % código compartido (móvil, escritorio y web), distribución por URL, menor costo, acceso a hardware más limitado (especialmente en iOS).
- **React vs. React Native — *"Learn once, write anywhere"*:**
  - Comparten el **núcleo de React**: componentes, props, estado, hooks, reconciliación declarativa y flujo unidireccional de datos.
  - Cambia el **renderizador** (el destino final):
    - Web (`react-dom`): traduce a elementos del **DOM** (`div`, `span`, `button`) estilizados por el motor CSS del navegador.
    - React Native (**Fabric**): no hay navegador ni DOM. JavaScript corre en **Hermes** (motor optimizado para móvil), habla con el SO vía **JSI** y crea **vistas nativas reales** (`View` → `UIView` en iOS / `android.view.View` en Android). El layout lo calcula **Yoga** (Flexbox en C++, sin cascada CSS y con `flexDirection: 'column'` por defecto).
- **Evolución de React Native:**
  - **Bridge** (arquitectura vieja, serialización JSON asíncrona → cuello de botella; contexto del caso **Airbnb 2018**) → **Hermes** (arranque rápido) → **Nueva Arquitectura** (**JSI + Fabric + TurboModules**, llamadas directas JS ↔ nativo sin serialización).
- **Expo vs. Vite (no son equivalentes — Diapositiva 03):**
  - **Vite** es una herramienta de build + servidor de desarrollo que emite archivos estáticos (HTML/JS/CSS) porque **el navegador ya es la plataforma**.
  - **Expo** es una **plataforma completa** encima de React Native (recomendada oficialmente por RN): abstrae Xcode, Android Studio, Gradle, certificados, keystores, provee módulos de hardware (`expo-camera`, `expo-haptics`, `expo-image-picker`) y servicios en la nube (**EAS** para compilar, subir a tiendas y enviar actualizaciones OTA).

### Anclaje en `ExpenseTracker`
- En **STP1**, Expo Go permitió probar la app en el celular el día 1 sin compilar nada nativo.
- En **STP4**, podés mostrar cómo [ExpenseCard.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/components/ExpenseCard.jsx) usa `<li>`, `<Link>`, `<span>`, `<time>` y CSS estándar en lugar de `<View>`, `<Text>`, `<Pressable>` y `StyleSheet.create(...)`, pero manteniendo exactamente el mismo modelo de React (`useExpenses()`, props, composición).

---

## 2. React Native + Expo vs. PWA con React — Elección y configuración real en `STP4`

### Comparativa directa
| Dimensión | React Native + Expo | PWA con React (`STP4`) |
| --- | --- | --- |
| **Acceso a hardware** | Profundo y parejo en Android e iOS (`expo-camera`, `expo-haptics`, background tasks, push completo). | Mediante Web APIs; soporte desigual (Chrome/Android avanza mucho más que Safari/iOS). |
| **Rendimiento / UI** | Vistas y gestos nativos; superior en listas masivas y animaciones complejas. | Motor web + DOM; más que suficiente para gestión de datos y formularios. |
| **Distribución** | Tiendas (Play Store / App Store), revisión, firmas (keystore / certificados Apple), cuenta paga en iOS. | **Una sola URL** (`workers.dev`): cero tiendas, cero revisión, cero comisiones. |
| **Actualizaciones** | OTA (EAS) solo para JS; cambios nativos exigen binario nuevo y conviven versiones viejas. | Instantáneas en cada push; todos abren la misma versión. |
| **Base de código** | iOS + Android (y Web solo con capa extra `react-native-web`). | 100 % única para móvil, tablet y escritorio, con HTML/CSS directos. |

### Justificación técnica de elegir PWA (más allá de "sabíamos React")
1. **Pragmatismo / evitar *over-engineering*:** ExpenseTracker es una app de **gestión de datos** (alta, listado, filtros, escaneo de tickets). No exige Bluetooth, NFC, procesamiento en segundo plano persistente ni presencia obligatoria en tiendas. Sumar la capa nativa agregaba complejidad sin retorno.
2. ***Time-to-Market* y foco de ingeniería:** Al dominar el stack web de React, el tiempo se invirtió en valor real del producto (cámara guiada con análisis de nitidez/brillo/reflejo, OCR local + fallback IA, cola offline para fotos, 76 tests unitarios) en lugar de pelear con builds nativos.
3. **Cero fricción (especialmente en contexto universitario):** El docente corrige abriendo una URL; un bug se arregla y se despliega en segundos. Además, la separación en capas ([arquitectura.md](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/docs/arquitectura.md)) aísla la lógica de negocio (`utils/`, `context/`, `services/`) de la vista, facilitando una eventual migración a React Native.
4. **Honestidad de ingeniería (¿cuándo SÍ Expo? — Diapositiva 06):** Si mañana ExpenseTracker fuera un producto comercial a largo plazo con miles de usuarios, **Expo** sería la opción fuerte: distribución en tiendas + EAS, compatibilidad sostenida por el SDK, hápticos reales en iPhone y menos "parches creativos" frente a límites del navegador (que en producción se vuelven costo de mantenimiento).

### Cómo están implementados los 3 pilares de la PWA en `STP4`

1. **Web App Manifest ([manifest.json](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/public/manifest.json)):**
   - Define `"display": "standalone"` (pantalla completa sin barra del navegador), `"orientation": "portrait"`, `"theme_color": "#0057FF"`, `"background_color": "#F3F7FC"` e íconos `192×192` (`any`) y `512×512` (`any maskable`).
2. **Service Worker + ciclo de vida seguro ([vite.config.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/vite.config.js), [main.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/main.jsx), [appUpdate.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/appUpdate.js)):**
   - Configurado con `VitePWA({ registerType: 'prompt', workbox: { clientsClaim: true }, manifest: false, includeAssets: ['manifest.json', 'icons/*.png', 'fonts/*.ttf'] })`.
   - **Detalle diferencial para destacar:** en [main.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/main.jsx#L11), al detectar una nueva versión (`onNeedRefresh`), no recarga de golpe: llama a [`applyWhenIdle`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/appUpdate.js#L6-L9), que revisa si hay un formulario de gasto o la cámara abiertos (`[data-testid="expense-sheet"], dialog[open]`) y espera a que el usuario termine para no perder la foto.
   - Sirve sobre **HTTPS** en producción (`expense-tracker-pwa-stp4.nicotrib699.workers.dev`), requisito obligatorio del Service Worker y de `getUserMedia()`.
3. **APIs web de hardware + Mejora Progresiva (*Progressive Enhancement*):**
   - **Cámara controlada ([useCamera.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/hooks/useCamera.js)):** usa `navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } })` porque para OCR se necesita controlar encuadre, brillo, reflejo, nitidez (laplaciano) y quietud.
     - Permisos según la cátedra: pedido ***just-in-time*** al tocar «Escanear ticket», ***Pre-Permission Dialog*** explicativo ([CaptureIntro.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/components/receipt-capture/CaptureIntro.jsx)), chequeo previo con `navigator.permissions.query({ name: 'camera' })` y **degradación elegante** si se rechaza (cámara del sistema `<input capture>` → galería → carga manual).
   - **Sensor / Vibration API ([vibration.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/vibration.js)):** 14 patrones en uso (`saved: [100]`, `removed: [80, 80, 80]`, `error: [60, 40, 60, 40, 60]`, etc.) + 6 de laboratorio, disparados de forma centralizada (`useButtonVibration` con `data-vibration`). En **iPhone/Safari**, `isVibrationSupported()` devuelve `false`: la app muestra el interruptor deshabilitado con explicación y sigue funcionando sin romperse.
   - **OCR local primero ([ocr.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/ocr.js)):** corre **Tesseract.js (LSTM)** con binarización adaptativa en el teléfono (gratis y offline si el modelo español ya se cacheó en IndexedDB). Solo si la confianza baja de **80/100** consulta a Workers AI en la nube.

---

## 3. Firestore Offline en la PWA (y la cola propia para fotos)

### Teoría clave
- En navegador, el SDK de Firestore usa **IndexedDB** como caché local persistente (`persistentLocalCache`).
- **Flujo *Offline-First*:**
  1. **Lecturas locales:** si no hay red, responde inmediatamente desde IndexedDB.
  2. **Escrituras optimistas (*latency compensation*):** al crear/modificar un documento, Firestore lo escribe en caché local, dispara el listener (`onSnapshot`) al instante para actualizar la UI y encola la mutación.
  3. **Sincronización automática:** al volver internet, envía las operaciones pendientes en segundo plano. Los conflictos se resuelven por ***Last Write Wins*** (última escritura que llega al servidor gana).

### Cómo está implementado en `STP4`
1. **Persistencia multi-pestaña en [firebase.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/firebase.js#L22-L24):**
   ```js
   export const db = app
     ? initializeFirestore(app, {
         localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
       })
     : null;
   ```
   - `persistentLocalCache` guarda los documentos y mutaciones pendientes en **IndexedDB** (sobrevive al cierre de la PWA).
   - `persistentMultipleTabManager()` coordina la caché si el usuario abre la PWA en dos pestañas a la vez (sin esto, la segunda pestaña perdería persistencia).
2. **ID generado en cliente y escritura no bloqueante en [expensesStore.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/expensesStore.js#L14-L20):**
   - [`createExpense`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/expensesStore.js#L14-L20) hace `const ref = doc(collection(db, EXPENSES_COLLECTION))` para obtener el `id` **antes** de tener conexión (indispensable para vincular la foto en la cola) y ejecuta `setDoc(...)` **sin `await`**, porque offline la promesa recién se resuelve al reconectar.
3. **Listener en tiempo real + metadatos en [expensesStore.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/expensesStore.js#L8-L11) y [firebase.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/firebase.js#L38-L50):**
   - `onSnapshot(expensesQuery, { includeMetadataChanges: true }, ...)` recibe cambios tanto locales como confirmados por servidor.
   - [`toExpense`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/firebase.js#L38-L50) usa `snapshot.data({ serverTimestamps: 'estimate' })` porque `serverTimestamp()` vale `null` hasta que el servidor confirma, y marca `pending: snapshot.metadata.hasPendingWrites` para saber qué gastos están pendientes de sincronizar.
4. **Respaldo sin Firebase ([useExpenseSource.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/context/useExpenseSource.js)):** si no hay variables de Firebase configuradas, la app degrada a `localStorage`.

### El gran problema real que resolvieron: Firestore NO encola archivos binarios
> [!IMPORTANT]
> **Punto fuerte para impresionar al tribunal:** Firestore resuelve el offline de los **datos estructurados** (el gasto JSON), pero **no puede encolar la foto** que va a Cloudinary. Si el usuario saca una foto sin internet, ¿qué pasa?

Para resolverlo implementaron una **cola persistente propia en IndexedDB** (`expensetracker-receipts`, store `tasks`) en [receiptQueue.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/receiptQueue.js) orquestada por [`useReceiptQueue`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/hooks/useReceiptQueue.js#L11-L89):

```mermaid
sequenceDiagram
  actor U as Usuario (Sin conexión)
  participant UI as useSaveExpense / Context
  participant FS as Firestore SDK (IndexedDB)
  participant Q as receiptQueue (IndexedDB)
  participant CL as Cloudinary
  participant W as Cloudflare Worker

  U->>UI: Guarda gasto con foto WebP
  UI->>FS: createExpense() → genera id + setDoc() local
  UI->>Q: enqueueUpload(expenseId, blob)
  FS-->>UI: onSnapshot inmediato (pending: true)
  Q-->>UI: URL.createObjectURL(blob) (vista previa local)
  Note over U,W: Vuelve internet (evento online / visibilitychange)
  FS->>FS: Sincroniza gasto a la nube
  Q->>CL: POST /image/upload (unsigned)
  CL-->>Q: secure_url
  Q->>FS: updateDoc(expenseId, { receiptUrl: secure_url })
  Note over Q,W: Si el gasto se borró: tarea 'delete' → POST /api/receipts/delete
```

Detalles clave del código de la cola ([receiptQueue.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/receiptQueue.js)):
- **Dos tipos de tareas:** `upload` (`{ expenseId, blob }`) y `delete` (`{ url }` para limpiar comprobantes huérfanos en Cloudinary).
- **Vista previa instantánea:** [useReceiptQueue.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/hooks/useReceiptQueue.js#L29-L31) crea `URL.createObjectURL(task.blob)` y lo expone en `pendingReceipts[expenseId]`, que [ExpenseMark.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/components/ExpenseMark.jsx#L13) y [ReceiptThumbnail.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/pages/expense-detail/ReceiptThumbnail.jsx#L7) muestran con un badge de sincronización pendiente.
- **Disparadores de vaciado:** al montar la app, al volver la conexión (`window` evento `online`), al volver a la pestaña (`visibilitychange`) y por temporizador cada `15 s` si `retryLater` es `true`.
- **Resiliencia:**
  - Los errores de red (`offline`, `network`, `timeout`, `aborted`) pausan la cola **sin gastar intentos**.
  - Hasta `MAX_ATTEMPTS = 8` para tareas `delete` (útil cuando el Worker devuelve `409 still-referenced` porque Firestore todavía no propagó la baja del gasto).
  - Ventana de gracia `ORPHAN_GRACE_MS = 60000` (60 s): si un gasto fue eliminado antes de subir su foto, la foto no se sube; si se eliminó justo mientras subía, automáticamente encola un `delete`.
  - **Testeable en Node:** `runQueue()` recibe las dependencias inyectadas (`storage`, `upload`, `deleteRemote`, etc.) y tiene un `memoryStorage()` para pruebas unitarias sin navegador.

---

## 4. Firestore: Ámbito educativo vs. Producción real (BaaS vs. Backend propio)

### Por qué Firestore es ideal para estudiar y MVPs
- **BaaS (*Backend as a Service*):** el proveedor ya opera el servidor, la API, la replicación, los backups y el escalado.
- **Velocidad:** en ~80 líneas ([firebase.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/firebase.js) + [expensesStore.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/expensesStore.js)) se obtiene tiempo real (`onSnapshot`), persistencia offline en IndexedDB y autenticación anónima (`signInAnonymously`), dentro del plan gratuito sin tarjeta.
- **Seguridad declarativa en [firestore.rules](https://github.com/Niquinhoo/Programacion-3/blob/STP4/firestore.rules):**
  - Valida en el servidor de Firebase la estructura exacta del gasto (`title` 1–100 chars, `amount > 0`, `category` en la lista cerrada, `notes ≤ 1000`, `createdAt == request.time`).
  - Restringe `update` **únicamente** al campo `receiptUrl` (`affectedKeys().hasOnly(['receiptUrl'])`).
  - Crea un **contrato entre servicios**: solo acepta `receiptUrl` que matchee `https://res[.]cloudinary[.]com/.*`.

### Por qué suele evitarse (o reemplazarse) en producción real
1. **Costos impredecibles por operación:** se cobra por lectura, escritura y borrado. Un bucle infinito en un `useEffect`, un listado mal paginado o tráfico abusivo dispara la factura.
2. ***Vendor lock-in*:** el modelo de datos, el SDK cliente y las reglas declarativas te atan al ecosistema de Google; migrar después es costoso.
3. **Limitaciones NoSQL documental:** no hay `JOINs` ni agregaciones complejas nativas. Hacer reportes reales (gastos por usuario, por mes, por categoría, presupuestos, comprobantes compartidos) obliga a desnormalizar y mantener datos duplicados a mano.
4. **Límites de seguridad y negocio en cliente:**
   - En [firestore.rules](https://github.com/Niquinhoo/Programacion-3/blob/STP4/firestore.rules#L9) se ve claro el compromiso educativo: `allow read, delete: if true;` (sin cuentas de usuario reales).
   - **Regla de oro del proyecto:** *todo lo que llega al navegador es público* (incluso toda variable `VITE_*` queda incrustada en el bundle JS, como documenta [cloudinary.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/cloudinary.js#L9-L11)).
   - En cuanto una operación necesita un **secreto** (borrar en Cloudinary) o **cuesta dinero** (llamar a IA), **un BaaS directo desde el cliente no alcanza**: hace falta un servidor intermedio (en `STP4`, el Cloudflare Worker mínimo).

### Qué usarían si ExpenseTracker pasara a producción (Diapositiva 15)
- **Base de datos relacional gestionada (PostgreSQL):** Amazon RDS / Aurora en AWS, o **Cloudflare D1** / PostgreSQL conectado con **Hyperdrive** en Cloudflare. Esquema normalizado (`users`, `expenses`, `categories`, `receipts`), índices por `(user_id, created_at)`, migraciones versionadas y costos predecibles.
  - *Conexión con el propio repo:* en **STP2** ya habían escrito migraciones SQL (`pwa/migrations/0001_create_expenses.sql`) y una API REST sobre **D1** ([worker/index.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/index.js)).
- **Autenticación y sesiones reales:** sesiones server-side con cookie `HttpOnly`, `Secure`, `SameSite` (revocables al instante) o JWT de vida corta + refresh token rotado, en lugar de la sesión anónima actual.

---

## 5. Almacenamiento de archivos/imágenes: Cloudinary hoy vs. Cloudflare R2 y Suite Cloudflare en producción

### Principio base: cada dato en su lugar
Las bases de datos (Firestore o PostgreSQL) guardan **datos estructurados y metadatos** (enlaces), **nunca archivos binarios** de varios megabytes. En ExpenseTracker, la imagen va a **Cloudinary** y en Firestore solo se guarda la `secure_url`.

### Pipeline real de imágenes en `STP4` (4 etapas)

1. **Optimización local en el teléfono ([image.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/image.js)):**
   - Redibuja la foto en un `<canvas>` sin agrandarla (`fitWidth` máx. **`1200 px`**) y la exporta con calidad **`0.6`** en **`image/webp`**.
   - **Degradación elegante para Safari:** [`encodeCanvas`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/image.js#L50-L56) detecta si el navegador no sabe codificar WebP (Safari devuelve PNG) y cae automáticamente a `image/jpeg`; después Cloudinary la entrega en WebP.
   - Resultado verificado: baja de **64–128 KB a ~18–21 KB** antes de subir (ahorra datos móviles, batería y cuota de Cloudinary).
2. **Subida directa por API REST *unsigned* ([cloudinary.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/cloudinary.js#L38-L81)):**
   - `POST https://api.cloudinary.com/v1_1/<cloudName>/image/upload` con `multipart/form-data` (`file` + `upload_preset`), timeout de `30 s` y `AbortController`.
   - El preset *unsigned* permite subir sin exponer `CLOUDINARY_API_KEY` ni `CLOUDINARY_API_SECRET` en el navegador. Devuelve JSON con `secure_url`.
3. **Transformaciones al vuelo por URL + CDN ([cloudinary.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/cloudinary.js#L86-L92)):**
   - [`getReceiptThumbnail(url, width, height)`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/cloudinary.js#L86-L92) inyecta parámetros justo después de `/upload/`:
     - En el listado ([ExpenseMark.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/components/ExpenseMark.jsx#L12)): `c_fill,w_144,h_144,q_auto,f_webp` → miniatura cuadrada de ~1,5 KB.
     - En el detalle ([ReceiptThumbnail.jsx](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/pages/expense-detail/ReceiptThumbnail.jsx#L10)): `c_limit,w_800,q_auto,f_webp` → solo achica, nunca agranda.
   - *Por qué no Firebase Storage ni S3 en STP4:* Storage/S3 solo almacenan bytes; generar miniaturas exigiría escribir una Cloud Function o Lambda extra. Además, los buckets nuevos de Firebase Storage piden pasar al plan pago Blaze.
4. **Frontera de seguridad en el Cloudflare Worker ([router.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/routes/router.js)):**
   - **`POST /api/receipts/delete`** ([deleteReceipt.controller.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/controllers/deleteReceipt.controller.js)):
     1. Verifica secretos del Worker (`wrangler secret put`) → `503` si faltan.
     2. Valida que la URL pertenezca a la carpeta de comprobantes de ExpenseTracker (`publicIdFromUrl`) → `400`.
     3. Consulta a Firestore REST (`isReceiptReferenced`) para impedir que alguien borre un comprobante que todavía usa algún gasto → `409`.
     4. Firma los parámetros (`invalidate`, `public_id`, `timestamp`) con **SHA-1** + `CLOUDINARY_API_SECRET` ([signature.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/services/cloudinary/signature.js)) y llama a `POST .../image/destroy` ([destroy.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/services/cloudinary/destroy.js)).
   - **`POST /api/receipts/read`** ([readReceipt.controller.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/controllers/readReceipt.controller.js)):
     1. Verifica el ID token **RS256** de Firebase Auth anónima (`requireUser`) → `401`.
     2. Valida que el cuerpo sea JPEG `≤ 1 MiB` y `≤ 720 × 2560 px` (`readJpeg`, [limits.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/config/limits.js)) → `400/413/415`.
     3. Reserva cuota (`10 req/min` por usuario/IP y tope global `US\$ 0,50/mes`) en Firestore antes de gastar (`takeQuota`) → `429`.
     4. Invoca **Workers AI** (`env.AI`) con corte de `10 s` (menor a los `15 s` del cliente) y ajusta la reserva al consumo real de tokens (`settleQuota`).

### Producción real: Cloudinary vs. Cloudflare R2 y Suite Cloudflare

| Servicio | Rol en producción | Ventaja principal | Cuándo elegirlo |
| --- | --- | --- | --- |
| **Cloudinary** | Media pipeline gestionado (transformación + optimización + CDN) | Recorte, redimensionado, `q_auto`, WebP/AVIF **al vuelo por URL** sin programar workers de imágenes. | Apps con mucha transformación dinámica de fotos/video y equipos chicos (o MVPs / ámbito educativo). |
| **Cloudflare R2** | Object Storage compatible con API de **Amazon S3** | **Cero costos de egreso (*0 egress fees*)** al servir archivos a gran escala. | Almacenar y servir alto volumen de archivos (imágenes ya procesadas, PDFs, backups) con costos predecibles. Subida vía **URLs presignadas** emitidas por tu API (el binario nunca pasa por tu servidor). |
| **Cloudflare Images** | Transformación y entrega de imágenes en el borde | Alternativa directa a Cloudinary integrada en la misma cuenta/red de Cloudflare. | Cuando ya estás en el ecosistema Cloudflare y querés optimizar imágenes sin sumar otro proveedor. |

### Ejemplo de arquitectura real 100 % Cloudflare (evolución directa de `STP4`)
Como ExpenseTracker ya corre en **Cloudflare Workers** ([wrangler.jsonc](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/wrangler.jsonc)), escalarlo en esa misma suite quedaría así:
- **Cloudflare Pages / Workers Static Assets:** aloja el build estático de la PWA React en el borde (`not_found_handling: "single-page-application"`, `run_worker_first: ["/api/*"]`).
- **Cloudflare Workers:** API REST, autenticación/sesiones, emisión de URLs presignadas, control de cuotas y **Workers AI**.
- **Cloudflare R2:** bucket para guardar los comprobantes sin pagar transferencia de salida (*egress*).
- **Cloudflare Queues:** procesamiento asíncrono en segundo plano (generación de miniaturas, OCR/IA en lote).
- **Cloudflare D1** (SQLite serverless en el edge) o **PostgreSQL gestionado + Hyperdrive:** base relacional para reportes y consultas complejas.
- **Cloudflare Images:** alternativa a Cloudinary si se necesitan variantes al vuelo.

*(Contraste con **AWS**, Diapositiva 15: S3 + CloudFront, RDS/Aurora, Lambda + SQS, Cognito. AWS gana en catálogo enterprise y control fino de red por regiones; Cloudflare gana en ejecución en el borde, simplicidad y cero egress en R2).*

---

## 6. Machete para defender la exposición (Datos + Preguntas del tribunal)

### Números reales verificados (para responder preguntas sin dudar)
- **Commits:** 53 en 4 sprints (`13` STP1 · `+8` STP2 · `+8` STP3 · `+24` STP4).
- **Tests:** `76 / 76` tests unitarios pasando en la PWA (`npm test` con `node --test`).
- **Limpieza al pasar solo a PWA:** `−13.918` líneas (commit `6a0e008`).
- **Cámara guiada:** analiza cada `200 ms` (brillo `≥ 75`, reflejo `≤ 12 %`, nitidez laplaciana `≥ 150`, quietud `≤ 14`) y dispara sola tras `0,9 s` estables.
- **Compresión local:** `<canvas>` máx. `1200 px`, calidad `0,6` → WebP (`64 KB → 21 KB` en demo; `128 KB → 18 KB` en pruebas reales; miniatura `144×144` = `1,5 KB`).
- **OCR + IA:** Tesseract LSTM con umbral **`80/100`**. Si cae debajo, Workers AI con cuota `10 req/min`, tope **`US\$ 0,50/mes`**, timeout `10 s` Worker / `15 s` cliente (~`490 lecturas/día` en plan gratis tras optimizar a 2 pasadas).
- **Cola offline (`receiptQueue`):** IndexedDB, hasta `8` reintentos, gracia de `60 s` para gastos huérfanos, retry cada `15 s`.
- **Vibración:** `14` patrones en uso + `6` de laboratorio.

### Preguntas bravas posibles del tribunal y cómo responderlas en 20 segundos

1. **«¿Por qué descartaron React Native/Expo en STP4 si ya lo tenían andando?»**
   > Porque la consigna evaluaba un solo proyecto y mantener dos bases sin trabajo nuevo en una de ellas es exactamente el costo que advierte la teoría (`−13.918` líneas). Para una app de gestión de datos en contexto universitario, la PWA nos dio despliegue instantáneo por URL sin tiendas ni firmas; en un producto comercial con foco en iOS, volveríamos a Expo.
2. **«¿Si Firestore ya funciona offline, para qué programaron una cola en IndexedDB?»**
   > Porque Firestore solo cachea y sincroniza **documentos JSON**, no archivos binarios. Si alguien guarda un gasto con foto sin internet, Firestore guarda el gasto inmediatamente en IndexedDB y nuestra cola `expensetracker-receipts` guarda el `Blob` de la foto, muestra una vista previa local con `createObjectURL` y, al volver el evento `online`, la sube a Cloudinary y ejecuta `updateDoc` con la `secure_url`.
3. **«¿Por qué usar `registerType: 'prompt'` en el Service Worker en vez de actualizar automáticamente?»**
   > Porque una actualización automática recarga la página. Si justo alguien estaba sacando la foto de un ticket o llenando el formulario, perdería todo. Con [`applyWhenIdle`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/appUpdate.js#L6-L9) dejamos el Service Worker nuevo esperando y aplicamos la recarga recién cuando no hay ningún modal ni cámara abiertos.
4. **«¿Qué diferencia hay entre cómo llaman a Cloudinary y cómo llaman a Firestore?»**
   > Cloudinary es **REST puro** (`fetch` POST con `FormData` y preset *unsigned* que devuelve JSON con `secure_url`), salvo el borrado que requiere firma **SHA-1** con el `API_SECRET` en el Worker. Firestore se usa mediante su **SDK modular** (`doc`, `setDoc`, `onSnapshot`), que maneja conexión persistente, caché en IndexedDB y *latency compensation* sin escribir `fetch` a mano (solo el Worker usa la API REST de Firestore autenticado con cuenta de servicio RS256).
5. **«¿Cómo evitan que alguien use su endpoint de IA para gastarles dinero o borre fotos ajenas?»**
   > Aplicando la regla de que *todo lo que llega al navegador es público*: secretos y controles viven solo en el Worker. `/api/receipts/read` exige ID token RS256 de Firebase, valida peso/dimensiones del JPEG y descuenta cuota (`10/min` y tope `US\$ 0,50/mes`) antes de llamar a Workers AI. `/api/receipts/delete` valida el `public_id`, verifica en Firestore que ningún gasto siga referenciando esa URL (si la usa, devuelve `409`) y recién ahí firma el `destroy` con el `API_SECRET`.
6. **«¿Por qué eligieron Cloudinary y no Firebase Storage o S3/R2?»**
   > En STP4 necesitábamos subida *unsigned* desde el navegador, miniaturas al vuelo por URL (`c_fill,w_144,h_144,q_auto,f_webp`) y CDN gratis sin tarjeta. Firebase Storage hoy exige plan Blaze para buckets nuevos y, igual que S3/R2, solo almacena bytes (habría que programar funciones para miniaturas). En **producción a gran escala**, sí migraríamos el almacenamiento masivo a **Cloudflare R2** (por tener **0 egress fees**) con URLs firmadas y colas para generar miniaturas.
7. **«¿Cuándo dejarían Firestore en un proyecto real?»**
   > Cuando el volumen de lecturas/escrituras haga impredecible el costo, cuando el negocio pida reportes relacionales (por usuario, mes, categoría, presupuestos) sin desnormalizar todo a mano, o cuando no podamos asumir el *vendor lock-in* de Google. Migraríamos a PostgreSQL gestionado (RDS o Cloudflare D1/Hyperdrive) con API propia y sesiones en servidor.
8. **«¿Qué pasa en iPhone con la PWA?»**
   > Dos límites reales de Safari que resolvimos con mejora progresiva: `navigator.vibrate()` no existe, así que deshabilitamos el interruptor con una explicación sin romper la app; y `<canvas>.toBlob('image/webp')` no codifica WebP en Safari, así que [`encodeCanvas`](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/image.js#L50-L56) cae automáticamente a JPEG y Cloudinary lo convierte a WebP al servirlo.

---

## 7. Plan rápido de estudio (3 pasadas antes de rendir)

1. **Pasada 1 — Hilo conductor (10 min):** Leé los títulos de las 17 diapositivas de [SPEECH.md](SPEECH.md) y verificá que podés explicar el puente entre bloques: *problema → sprints → plataformas (RN/Expo vs PWA) → dispositivo (cámara/OCR/vibración) → infraestructura (BaaS, Cloudinary, Worker, escala en Cloudflare/AWS) → conclusión*.
2. **Pasada 2 — Código de respaldo (10 min):** Abrí los 5 archivos "estrella" por si el tribunal pide ver código real:
   - [firebase.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/firebase.js) (caché IndexedDB multi-pestaña + `toExpense` con `hasPendingWrites`)
   - [receiptQueue.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/receiptQueue.js) (cola offline para fotos)
   - [cloudinary.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/src/services/cloudinary.js) (subida *unsigned* + transformaciones por URL)
   - [deleteReceipt.controller.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/controllers/deleteReceipt.controller.js) y [readReceipt.controller.js](https://github.com/Niquinhoo/Programacion-3/blob/STP4/pwa/worker/controllers/readReceipt.controller.js) (frontera de seguridad en el Worker)
   - [firestore.rules](https://github.com/Niquinhoo/Programacion-3/blob/STP4/firestore.rules) (validación declarativa + contrato con Cloudinary)
3. **Pasada 3 — Simulacro oral (15 min):** Practicá en voz alta los bloques de [SPEECH.md](SPEECH.md) y respondé las 8 preguntas de la sección 6 sin mirar las respuestas.

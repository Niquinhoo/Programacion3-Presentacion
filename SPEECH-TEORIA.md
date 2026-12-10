# Speech teórico — ExpenseTracker (Programación III · UNViMe)

Borrador para trabajar la presentación desde la teoría de la cátedra. Cada bloque
tiene tres partes:

- **Idea para la diapositiva:** la frase corta que puede ir en pantalla.
- **Lo que se dice:** el texto oral, para leer en voz alta y recortar.
- **Anclaje en ExpenseTracker:** el ejemplo del proyecto que respalda la idea (sin
  números de más; los datos duros están en `SPEECH.md`).

Fuente: `Programacion3/docs/informe-sprint-4.md`, sección «Marco teórico», que
resume el material de la cátedra en programacion3.notion.site y
waltermolina.notion.site.

Duración total estimada: **~9 minutos** (9 bloques de 45–70 s).

---

## 1 · El mapa de alternativas (~60 s)

**Idea para la diapositiva:** cuatro familias, ninguna ganadora: cada una equilibra
de otra forma rendimiento, experiencia, costo y velocidad de entrega.

**Lo que se dice:**

«Antes de hablar de nuestro proyecto, conviene ubicarlo en el mapa. La unidad
*Introducción al Desarrollo Móvil* ordena las opciones en cuatro familias. El
**desarrollo nativo**, con Swift o Kotlin, da el máximo rendimiento y acceso directo
al hardware, pero obliga a mantener una base de código por sistema. Las **apps
híbridas**, como Cordova o Ionic, comparten casi todo el código pero dibujan HTML
dentro de una WebView, y eso se nota en animaciones y listas largas. El
**cross-platform nativo**, como React Native o Flutter, comparte entre el 80 y el
90 % del código y llega a un rendimiento cercano al nativo. Y las **PWA** comparten
el 100 % entre móvil, escritorio y web, se distribuyen con una URL y cuestan lo
mínimo, a cambio de un acceso al hardware más limitado, sobre todo en iOS.

Cada familia nació para corregir un problema de la anterior, y las cuatro siguen
vigentes. La cátedra agrega algo importante: la decisión ya no es solo técnica. En
2026 Shopify volvió a Swift y Kotlin argumentando que los agentes de programación
abarataron mantener dos bases. El contexto de negocio pesa tanto como la
tecnología.»

**Anclaje en ExpenseTracker:** el proyecto recorrió dos de estas familias: React
Native con Expo en los primeros sprints y PWA hasta el final.

---

## 2 · React y React Native: mismo modelo, distinto destino (~70 s)

**Idea para la diapositiva:** *Learn once, write anywhere* — lo que cambia es qué se
dibuja al final.

**Lo que se dice:**

«La confusión más común es pensar que React Native es "React para celulares". Los
dos comparten el modelo: componentes, props, estado, hooks, renderizado declarativo
y datos que fluyen en un solo sentido. La diferencia está en el destino. En la web,
React convierte el árbol de componentes en elementos HTML del DOM: un `div`, un
`span`, un `button`. En React Native, ese mismo árbol se convierte en vistas nativas:
un `View` termina siendo un `UIView` en iOS o un `android.view.View` en Android.

De ahí salen las demás diferencias: en la web hay CSS, en React Native objetos de
estilo con Flexbox y sin cascada; en la web se navega con la URL y el historial, en
React Native con pilas y pestañas nativas; la web corre en el motor del navegador y
React Native en Hermes, un motor pensado para móviles; y la web se entrega como un
build estático, mientras que React Native necesita un binario por plataforma.

Meta lo resume como *Learn once, write anywhere*, en contraste con el *write once,
run anywhere* de Java. No promete que la misma app funcione igual en todos lados:
promete que con el mismo conocimiento se construyan apps que respeten las
convenciones de cada plataforma.»

**Anclaje en ExpenseTracker:** el mismo equipo, con el mismo conocimiento de React,
construyó las dos versiones de la app.

---

## 3 · Cómo maduró React Native (~50 s)

**Idea para la diapositiva:** Bridge → Hermes → Nueva Arquitectura (JSI, Fabric,
TurboModules).

**Lo que se dice:**

«La unidad también repasa cómo evolucionó React Native por dentro. Al principio,
JavaScript y el código nativo se comunicaban a través de un **Bridge** que
serializaba cada mensaje, y ese ida y vuelta era el cuello de botella. En 2019, con
la versión 0.60, llegó **Hermes** como opción, y redujo los tiempos de arranque.
Entre 2021 y 2023 se completó la **Nueva Arquitectura**: con **JSI**, **Fabric** y
**TurboModules**, JavaScript puede llamar directamente al código nativo, sin pasar
por la serialización del Bridge.

Por eso la cátedra presenta el caso de Airbnb, que abandonó React Native en 2018, no
como un fracaso de la tecnología sino como el diagnóstico de las limitaciones que
esta nueva arquitectura vino a resolver.»

**Anclaje en ExpenseTracker:** bloque de contexto; opcional si falta tiempo.

---

## 4 · Ventajas y desventajas, según la cátedra (~60 s)

**Idea para la diapositiva:** React Native gana en hardware; la PWA gana en
distribución.

**Lo que se dice:**

«Con ese mapa, la cátedra pone en la balanza los dos caminos que nos tocaban.

**React Native** reutiliza la mayor parte del código entre iOS y Android, se siente
mucho más nativo que una WebView y tiene buena experiencia de desarrollo con Hot
Reload. En contra: algunas funciones siguen pidiendo código específico por
plataforma, sobre todo con hardware o APIs nuevas; depende de una capa mantenida por
terceros que puede tardar en adoptar novedades del sistema operativo; y cuando algo
falla, el equipo tiene que saber del framework y también de la plataforma nativa.

La **PWA** se distribuye con una URL: sin tiendas, sin procesos de aprobación y sin
comisiones. Las actualizaciones llegan al instante, pesa mucho menos y una sola base
sirve para todo. En contra: el soporte no es parejo, porque Android y Chrome
integran mucho más que iOS y Safari, y el acceso a hardware especializado sigue
siendo más limitado.

La cátedra cierra con un criterio: la PWA encaja mejor en apps de contenido,
productividad, comercio o gestión de datos, donde distribuir y mantener fácil vale
más que acceder a todo el hardware. ExpenseTracker es exactamente ese caso.»

**Anclaje en ExpenseTracker:** es una app de gestión de datos (gastos), el caso que
la teoría señala para una PWA.

---

## 5 · Los tres pilares de una PWA y la mejora progresiva (~70 s)

**Idea para la diapositiva:** Manifest + Service Worker + APIs web, sobre una idea:
la app nunca deja de funcionar por falta de una característica.

**Lo que se dice:**

«Según *La Web como Plataforma Abierta*, una PWA es una aplicación web común —en
nuestro caso una SPA con React— que va ganando capacidades según lo que soporte el
navegador. Eso se llama **mejora progresiva**: la app nunca deja de funcionar porque
falte una característica; simplemente la usa cuando está.

Se apoya en tres pilares. El primero es el **Web App Manifest**, un JSON que le dice
al sistema operativo cómo presentar la app instalada: nombre, íconos, colores y modo
`standalone`, sin barra del navegador. El segundo es el **Service Worker**, un script
que corre en otro hilo, fuera del DOM, y hace de intermediario entre la app y la
red: permite cachear recursos y trabajar *offline-first*. Tiene un ciclo de vida
propio —se registra, se instala y se activa— independiente de la pestaña, y fuera de
`localhost` exige HTTPS. El tercero son las **APIs web de hardware**: la cámara,
el almacenamiento persistente con IndexedDB, el estado de la red y los sensores.»

**Anclaje en ExpenseTracker:**

- Mejora progresiva: en iPhone, Safari no implementa la vibración; el interruptor
  aparece deshabilitado con una explicación y la app sigue funcionando.
- Ciclo de vida del Service Worker: la versión nueva queda instalada y en espera
  hasta que la persona no esté cargando un gasto, para no perder la foto.

---

## 6 · Permisos y cámara (~70 s)

**Idea para la diapositiva:** pedir el permiso justo a tiempo, explicar antes y
seguir siendo útil si la respuesta es no.

**Lo que se dice:**

«El módulo *Cámara y Captura Multimedia* empieza por los permisos. Todo permiso
tiene un ciclo de vida: arranca indeterminado, la app lo solicita, el sistema
muestra su diálogo y la persona lo concede o lo deniega. La cátedra da tres
recomendaciones. Pedirlo ***just-in-time***, recién cuando la persona toca la
función, y no al abrir la app. Anteponer un ***Pre-Permission Dialog*** propio, que
explique para qué se va a usar, antes del diálogo del sistema. Y aplicar
**degradación elegante**: si la persona dice que no, la app tiene que seguir siendo
útil.

Después plantea la pregunta clave de la captura: *¿necesito solo una foto, o
necesito controlar el proceso?* Si alcanza con una foto, se delega al sistema: en la
web con `<input capture>`, en Expo con `expo-image-picker`. Si hay que controlar el
encuadre o procesar los fotogramas, se usa la cámara dentro de la app: en la web con
`getUserMedia()`, en Expo con `expo-camera`. Y antes de guardar, la imagen se
optimiza: se redibuja en un `<canvas>` a 1200 px de ancho y se exporta con
compresión 0,6.»

**Anclaje en ExpenseTracker:**

- Controlamos la captura, porque el OCR necesita una foto legible; la cámara del
  sistema queda como alternativa.
- El permiso se pide al tocar «Escanear ticket», con una pantalla propia antes.
- Si se rechaza: cámara del sistema → galería → carga manual.
- La optimización usa los mismos valores de la cátedra (1200 px, 0,6).

---

## 7 · Almacenamiento en la nube: cada dato en su lugar (~60 s)

**Idea para la diapositiva:** la imagen va a Cloudinary; la URL, a Firestore.

**Lo que se dice:**

«*Almacenamiento en la nube* parte de un principio: las bases documentales como
Firestore guardan datos estructurados, no archivos de varios megas. Por eso se
separan las responsabilidades. La imagen va a un servicio especializado,
**Cloudinary**, que devuelve una URL pública, la `secure_url`. Y esa URL se guarda en
**Firestore** junto al resto del gasto.

La subida se hace con `FormData` y un **Upload Preset unsigned**, que permite subir
sin poner ningún secreto en el cliente. Y Cloudinary ofrece **transformaciones por
URL**: agregando parámetros como `w_400` o `q_auto` se piden variantes de la misma
imagen al vuelo. La cátedra aclara que esto se combina con la optimización local, no
la reemplaza: se achica en el teléfono antes de subir y se piden variantes al
mostrar.»

**Anclaje en ExpenseTracker:** el listado pide miniaturas chicas por URL y el
detalle una versión más grande, a partir de la misma imagen ya optimizada en el
teléfono.

---

## 8 · Offline first y el servidor intermedio (~60 s)

**Idea para la diapositiva:** Firebase sincroniza los datos solo; lo que el cliente
no puede guardar, va a un servidor.

**Lo que se dice:**

«*Offline First con Cloud Firestore* presenta a Firebase como un *Backend as a
Service*: cachea los datos en el dispositivo y los sincroniza cuando vuelve la
conexión, sin que tengamos que escribir esa lógica. La persona carga un gasto sin
internet y la app responde igual.

El mismo módulo plantea una arquitectura en capas, y de ahí sale una regla: todo lo
que llega al navegador es público. El cliente puede tener valores que no dan
permisos, como la configuración web de Firebase o un preset *unsigned*, pero nunca
un secreto. Cuando una operación necesita un secreto o cuesta dinero, va a un
servidor intermedio.»

**Anclaje en ExpenseTracker:**

- Firestore ya encolaba los datos sin conexión, pero no los archivos: sumamos una
  cola en IndexedDB para las fotos.
- Borrar en Cloudinary exige una firma con el *API Secret*: la firma vive en el
  Worker de Cloudflare y el secreto nunca llega al navegador.
- La lectura con IA, que cuesta dinero, también pasa por el Worker. Y el orden
  —primero el OCR en el teléfono, después la nube— vuelve a ser mejora
  progresiva: sin conexión, la lectura local sigue funcionando.

---

## 9 · Conclusión: no hay una tecnología superior (~50 s)

**Idea para la diapositiva:** la mejor tecnología es la que encaja con los
requisitos.

**Lo que se dice:**

«Si comparamos pieza por pieza, en React Native habríamos resuelto lo mismo con
`expo-camera`, `expo-image-manipulator` y `expo-haptics`. La PWA nos dio el control
fino de la cámara sin dependencias nativas y una distribución con una URL, sin
tiendas. Su punto débil fue el sensor: en iPhone la vibración no funciona, mientras
que en React Native habría funcionado en los dos sistemas, a cambio de un ciclo de
distribución más pesado.

Eso coincide con lo que plantea la cátedra: no hay una tecnología superior en todo,
sino una que encaja mejor según los requisitos. Para una app de gestión de datos
como ExpenseTracker, la facilidad de distribución pesó más que el acceso completo al
hardware. Y mantener dos bases de código sin trabajo nuevo en una de ellas era
justamente el costo que la teoría atribuye al desarrollo con varias bases; por eso,
en el último sprint, nos quedamos solo con la PWA.»

---

## Cómo encaja con el deck actual (17 diapositivas)

Este borrador ya se aplicó en `SPEECH.md` y `src/speech.js`. Dónde quedó cada bloque:

| Bloque teórico | Diapositiva en `SPEECH.md` |
| --- | --- |
| 1 · Mapa de alternativas | 01 · El desafío (gestión de datos) y respuestas del tribunal |
| 2 · React y React Native | 03 · Expo y Vite no son lo mismo · 04 · React vs React Native (mismo núcleo, distinto renderizador) |
| 3 · Evolución de RN | 04 · React vs React Native (Hermes, JSI y Fabric en una frase); el resto, para preguntas |
| 4 · Ventajas y desventajas | 05 · Una web que se comporta como app · 06 · ¿Cuándo conviene Expo? |
| 5 · Pilares y mejora progresiva | 05 · Una web que se comporta como app |
| 6 · Permisos y cámara | 07 · Cámara guiada y permisos |
| 7 · Almacenamiento en la nube | 09 · Paso a paso (paso 5) · 12 · ¿Por qué Cloudinary? · 13 · Cómo se llama a cada API · 14 · Firebase y Cloudinary se reparten la tarea |
| 8 · Offline first y servidor | 10 · Cómo viajan las peticiones · 11 · BaaS vs backend tradicional · 15 · BaaS vs infraestructura propia (AWS o Cloudflare) |
| 9 · Conclusión | 16 · Vibración (límite en iPhone) · 17 · Cierre |

## Bibliografía para citar en la diapositiva final

Material de la cátedra (Walter Molina y Germán Muñoz, UNViMe): *Introducción al
Desarrollo Móvil*, *React Native*, *La Web como Plataforma Abierta*, *Service
Workers y Estrategias Offline*, *Arquitectura y Dispositivos* (*Offline First con
Cloud Firestore*, *Cámara y Captura Multimedia*, *Almacenamiento en la nube*).
Casos citados: Shopify Engineering (2026) y Airbnb Engineering (2018).

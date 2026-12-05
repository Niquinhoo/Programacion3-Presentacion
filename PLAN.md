# Presentación de ExpenseTracker — plan

Presentación web en React, horizontal, con un escenario 3D fijo detrás de las
diapositivas. Al scrollear (rueda, trackpad, flechas o PageDown del control
remoto) el carril avanza de costado y los objetos 3D viajan, giran y se
transforman entre una diapositiva y la siguiente.

## Estado del mockup (v0.1)

| Pieza | Estado |
| --- | --- |
| Carril horizontal (rueda vertical → scroll horizontal, flechas, snap) | Hecho |
| Canvas Three.js fijo con un teléfono que interpola su pose por diapositiva | Hecho |
| Pantalla del teléfono con la UI de ExpenseTracker (canvas 2D como textura) | Hecho |
| React vs React Native: capas que se separan detrás del teléfono | Hecho (básico) |
| Red neuronal 3D con onda de activación capa por capa | Hecho (básico) |
| Entrada de texto con anime.js (stagger) y pasos en loop | Hecho |
| Clips de HyperFrames | Hecho: 5 pasos del escáner sobre tomas reales, con stepper |

Ejecutar: `npm install`, `npm run dev`; validar con `npm test` y `npm run build`.

## Stack y por qué

| Herramienta | Para qué |
| --- | --- |
| React 19 + Vite 8 | Igual que la PWA: mismo tooling, cero curva. |
| Three.js vía `@react-three/fiber` | Escena declarativa en JSX; `useFrame` lee el scroll sin re-render de React. |
| `@react-three/drei` | `RoundedBox`, `Text`, y más adelante `useGLTF`, `MeshTransmissionMaterial`. |
| anime.js 5 | Todo lo 2D: aparición de textos, tablas, pasos, contadores, trazos SVG. |
| HyperFrames | Renderizar a MP4 las secuencias paso a paso que conviene mostrar como video. |

### Cómo se conectan

```
rueda / teclas ──► <main class="track"> (scroll horizontal)
                        │ onScroll
                        ▼
                 progress.current  (0 … N-1, número continuo, useRef)
                        │ leído en useFrame, sin setState
                        ▼
         <Canvas fijo> ─► Phone: poseAt(PHONE_POSES, t) + damp
                        ├► NeuralNet: weightAt(t, 3) → escala/visibilidad
                        └► (próximos objetos con su propio weightAt)
         <Slide> ─► IntersectionObserver ─► anime.js (textos, pasos)
```

Regla: **el 3D nunca pasa por el estado de React**. El scroll escribe un ref y
la escena lo lee 60 veces por segundo. React solo re-renderiza el contador.

## Guion de diapositivas

| # | Diapositiva | Qué hace el 3D | Qué hace anime.js / HyperFrames |
| --- | --- | --- | --- |
| 0 | Portada — ExpenseTracker | Teléfono flotando a la derecha | Título letra por letra (`splitText`) |
| 1 | Qué hace | Cruza a la izquierda y gira | Lista escalonada |
| 2 | Recorrido por sprints (STP1→STP4) | Teléfono avanza por una línea de tiempo 3D, cambia la pantalla por sprint | Contador de commits |
| 3 | React vs React Native | Teléfono en vista explotada: tu código → `react-dom` / `react-native` → DOM / vistas nativas. Versión final: **dos teléfonos** con el mismo componente, uno renderiza `<div>`s (cajas HTML) y el otro `<View>`s | Tabla de equivalencias fila por fila; código JSX que se reescribe (`scrambleText`) |
| 4 | Por qué PWA | Teléfono se instala: ícono vuela al home screen | Los tres pilares (manifest, service worker, HTTPS) |
| 5 | Red neuronal (OCR) | El teléfono sale y queda la red: píxeles entran, la onda viaja por las capas, sale el texto del ticket | Barra de confianza que sube hasta 80 y dispara «IA del Worker» |
| 6 | Escanear un comprobante (paso a paso) | Teléfono con la cámara guiada | **Clip HyperFrames** sincronizado con 5 pasos |
| 7 | Arquitectura | Bloques 3D: PWA → Worker → Firestore / Cloudinary / IA con partículas por las flechas | Etiquetas que aparecen al llegar cada partícula |
| 8 | Vibration API | Teléfono vibra (shake en `useFrame`) con cada patrón | Forma de onda SVG dibujada (`createDrawable`) |
| 9 | Cierre | Giro completo y QR a la PWA | — |

## La red neuronal, con detalle

Objetivo didáctico: que se entienda *qué* hace Tesseract sin fórmulas.

1. **Entrada:** un recorte real de ticket como textura; se pixela en una grilla
   de cubos (InstancedMesh) que «caen» en la capa de entrada.
2. **Propagación:** la onda ya implementada; se agregan partículas viajando por
   las aristas más fuertes (pesos falsos pero fijos, con `createSeededRandom`
   para que se vea igual en cada ensayo).
3. **LSTM:** la capa oculta se dibuja como celdas con un bucle de retorno
   (la «memoria» que lee el renglón de izquierda a derecha).
4. **Salida:** letras con `Text` de drei que forman `TOTAL $ 18.450` y una
   barra de confianza; debajo de 80 la red se apaga y un rayo va al Worker.

## React vs React Native, con detalle

- Mismo componente `ExpenseCard` en pantalla (código real del repo, rama STP3).
- Teléfono izquierdo: cajas etiquetadas `div`, `p`, `button`; derecho: `View`,
  `Text`, `Pressable`. Al scrollear, las cajas de un lado se transforman en las
  del otro (interpolar posición/escala de los mismos meshes).
- Banda inferior con lo que cambia de verdad: cámara (`<input capture>` vs
  `expo-image-picker`), vibración (`navigator.vibrate` vs `expo-haptics`),
  estilos, navegación, despliegue (Workers vs Expo Go).

## HyperFrames: cuándo y cómo

HyperFrames convierte una composición HTML (con GSAP/anime y CSS) en MP4. Sirve
para lo que en vivo sería frágil o pesado:

- Paso a paso del escáner (diapositiva 6): una composición por paso, renderizada
  a `public/clips/escaner-0N.mp4`; la diapositiva reproduce el clip del paso
  actual y avanza con la flecha (stepper: la tecla avanza el paso antes que la
  diapositiva).
- Transiciones de sección «cortina» si se quiere un look de video.
- **Respaldo:** exportar la presentación completa a video por si falla la PC del
  aula o el WebGL del proyector.

Flujo: carpeta `hyperframes/` con una composición por clip → `npx hyperframes
render` → MP4 en `public/clips/`. Requiere Chrome y ffmpeg; se instala recién
cuando se armen los clips (no hace falta para el mockup).

## Estructura de carpetas (objetivo)

```
src/
  App.jsx            carril, teclado, HUD
  Slide.jsx          layout + revelado con anime.js
  slides.jsx         contenido
  scene/
    Stage.jsx        Canvas, luces, cámara
    poses.js         poses por diapositiva + interpolación (testeado)
    Phone.jsx        teléfono y pantallas
    NeuralNet.jsx    red neuronal
    Architecture.jsx (próximo)
    TwinPhones.jsx   (próximo) React vs React Native
  clips/             (próximo) <video> de HyperFrames
hyperframes/         (próximo) composiciones
public/clips/        (próximo) MP4 renderizados
```

## Etapas

1. **Mockup** (este commit): carril, teléfono viajero, red, capas, anime.js.
2. **Contenido:** guion final de las 10 diapositivas, textos revisados contra
   `docs/informe-sprint-4.md` del repo.
3. **3D fuerte:** modelo GLB del teléfono (o el actual con mejor material),
   gemelos React/RN, arquitectura con partículas, red con ticket real.
4. **HyperFrames:** clips del escáner y video de respaldo.
5. **Pulido para el aula:** modo presentador (notas en otra ventana con
   `BroadcastChannel`), control remoto (PageUp/PageDown), fuentes locales
   (el `Text` de drei hoy baja la fuente de internet), prueba en el proyector,
   `prefers-reduced-motion`, código dividido por chunks (el bundle pesa 1,3 MB).
6. **Publicación:** Cloudflare Workers como la PWA, o `dist/` en un pendrive.

## Riesgos

- WebGL en la PC del aula: llevar el MP4 de respaldo.
- Sin internet: fuentes y modelos dentro del proyecto.
- Trackpads mandan `deltaX` además de `deltaY`: ya se respeta el gesto horizontal nativo.

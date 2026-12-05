# Programacion3-Presentacion

Presentación de [ExpenseTracker](https://github.com/Niquinhoo/Programacion-3)
(Programación III): una página en React, horizontal, con un escenario 3D
(Three.js) detrás de las diapositivas. Al scrollear, el teléfono 3D viaja,
gira y se transforma entre una diapositiva y la siguiente; anime.js anima los
textos y los pasos.

La app vive en su propio repositorio; este solo contiene la presentación.

## Ejecutar

```sh
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Controles: rueda o trackpad, flechas ← →, PageUp / PageDown (control remoto),
barra espaciadora.

## Contenido actual (mockup v0.1)

| # | Diapositiva | 3D |
| --- | --- | --- |
| 1 | Portada — ExpenseTracker | Teléfono con la UI de la app |
| 2 | Qué hace | El teléfono cruza y gira |
| 3 | React vs React Native | Vista explotada: código → `react-dom` / `react-native` → DOM / vistas nativas |
| 4 | Red neuronal (OCR con Tesseract LSTM + IA) | Red 3D con onda de activación por capas |
| 5 | Escanear un comprobante, paso a paso | Lugar para clips de HyperFrames |
| 6 | Cierre | Giro completo |

## Pantalla del teléfono

La pantalla muestra una grabación real de la PWA (`public/clips/app-demo.mp4`,
390 × 844, 21 s). Para regenerarla, levantar la app en modo localStorage desde
`Programacion3/pwa` y correr el script de Playwright:

```sh
VITE_FIREBASE_API_KEY= VITE_FIREBASE_PROJECT_ID= VITE_FIREBASE_APP_ID= npx vite --port 5190
node scripts/record-app.mjs   # deja public/clips/app-demo.webm
ffmpeg -i public/clips/app-demo.webm -c:v libx264 -crf 20 -pix_fmt yuv420p -an -movflags +faststart public/clips/app-demo.mp4
```

## Estructura

```
src/
  App.jsx          carril horizontal, teclado, HUD
  Slide.jsx        layout y revelado con anime.js
  slides.jsx       contenido de cada diapositiva
  scene/
    Stage.jsx      Canvas fijo, luces y cámara
    poses.js       pose del teléfono por diapositiva + interpolación (con tests)
    Phone.jsx      teléfono, pantalla y capas
    NeuralNet.jsx  red neuronal
```

El plan completo (guion de 10 diapositivas, HyperFrames, etapas y riesgos)
está en [PLAN.md](PLAN.md).

## Stack

React 19, Vite 8, Three.js con `@react-three/fiber` y `@react-three/drei`,
anime.js 5. HyperFrames para renderizar los clips paso a paso a MP4 (próxima
etapa).

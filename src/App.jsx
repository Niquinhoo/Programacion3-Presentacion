import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Slide from './Slide.jsx';
import { SLIDES } from './slides.jsx';
import { stepKey } from './stepper.js';
import { PresenterDrawer, PresenterWindow } from './Presenter.jsx';
import WebThreads from './WebThreads.jsx';
import { THREAD_POSES, threadShapeAt } from './threadShape.js';
import { createWheelGate, smoothDamp } from './scrollEngine.js';

const Stage = lazy(() => import('./scene/Stage.jsx'));

const INDICES = {
  reactRn: SLIDES.findIndex((s) => s.id === 'react-vs-rn'),
  camera: SLIDES.findIndex((s) => s.id === 'camara-permisos'),
  neural: SLIDES.findIndex((s) => s.id === 'red-neuronal'),
  flow: SLIDES.findIndex((s) => s.id === 'flujo'),
  requests: SLIDES.findIndex((s) => s.id === 'peticiones'),
  vibration: SLIDES.findIndex((s) => s.id === 'vibracion'),
  allies: SLIDES.findIndex((s) => s.id === 'aliados'),
  scale: SLIDES.findIndex((s) => s.id === 'escalar'),
};

export default function App() {
  const isPresenterView =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('presenter') === '1';

  if (isPresenterView) return <PresenterWindow />;
  return <Deck />;
}

function Deck() {
  const track = useRef();
  const progress = useRef(0); // diapositiva actual como número continuo; la escena lo lee en cada frame
  const [current, setCurrent] = useState(0);
  const step = useRef(0); // paso actual de flujo; el teléfono lo lee en cada frame
  const [stepView, setStepView] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const vibrationTrigger = useRef(null);
  const currentRef = useRef(0);

  const showStep = useCallback((i) => {
    step.current = i;
    setStepView(i);
  }, []);

  const handleVibrate = useCallback((pattern) => {
    vibrationTrigger.current = { pattern, startedAt: performance.now() };
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // Sin soporte físico o bloqueado en escritorio: la animación 3D sigue funcionando.
    }
  }, []);

  const getThreadShape = useCallback(() => threadShapeAt(progress.current), []);

  useEffect(() => {
    const el = track.current;
    const clampSlide = (n) => Math.min(Math.max(n, 0), SLIDES.length - 1);
    const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const wheelGate = createWheelGate();

    let pos = 0;
    let vel = 0;
    let target = 0;
    let raf = 0;
    let lastTime = 0;
    let animating = false;
    let lastWrittenTop = 0;

    const syncSlideState = (p) => {
      progress.current = p;
      const rounded = clampSlide(Math.round(p));
      // Cada diapositiva con pasos arranca en el primero.
      if (rounded !== currentRef.current) showStep(0);
      currentRef.current = rounded;
      setCurrent(rounded);
    };

    const writeScroll = (p) => {
      lastWrittenTop = p * el.clientHeight;
      el.scrollTop = lastWrittenTop;
    };

    const frame = (now) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 1 / 60;
      lastTime = now;
      const next = smoothDamp(pos, target, vel, 0.17, dt);
      pos = next.value;
      vel = next.velocity;

      if (Math.abs(target - pos) < 0.0015 && Math.abs(vel) < 0.01) {
        pos = target;
        vel = 0;
        animating = false;
        raf = 0;
        writeScroll(pos);
        syncSlideState(pos);
        return;
      }

      writeScroll(pos);
      syncSlideState(pos);
      raf = requestAnimationFrame(frame);
    };

    const startScroll = (nextTarget) => {
      target = clampSlide(nextTarget);
      if (reducedMotion()) {
        cancelAnimationFrame(raf);
        raf = 0;
        animating = false;
        pos = target;
        vel = 0;
        writeScroll(pos);
        syncSlideState(pos);
        return;
      }
      if (!animating) {
        animating = true;
        lastTime = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const onScroll = () => {
      if (!el.clientHeight) return;
      if (animating || Math.abs(el.scrollTop - lastWrittenTop) <= 2) return;
      pos = el.scrollTop / el.clientHeight;
      target = clampSlide(Math.round(pos));
      vel = 0;
      syncSlideState(pos);
    };

    const go = (dir) => {
      // Quieto sobre una diapositiva con pasos (escáner, peticiones): primero recorre sus pasos.
      const steps = SLIDES[target]?.steps;
      if (steps && Math.abs(pos - target) < 0.25) {
        const next = stepKey(step.current, dir, steps.length);
        if (!next.move) return showStep(next.step);
      }
      const nextTarget = clampSlide(target + dir);
      if (nextTarget === target) return;
      showStep(0);
      startScroll(nextTarget);
    };

    const goToSlide = (idx) => {
      const nextTarget = clampSlide(idx);
      if (nextTarget === target) return;
      showStep(0);
      startScroll(nextTarget);
    };

    const onWheel = (e) => {
      if (e.target instanceof Element && e.target.closest('.presenter-drawer')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const dir = wheelGate(e.deltaY, performance.now());
      if (dir !== 0) go(dir);
    };

    const onResize = () => {
      writeScroll(pos);
    };

    const onKey = (e) => {
      if (e.key === ' ' && e.target.closest?.('button')) return;
      if (e.key === 'n' || e.key === 'N') {
        setNotesOpen((open) => !open);
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        setNotesOpen(false);
        return;
      }
      if (e.key === 'Home') {
        goToSlide(0);
        e.preventDefault();
        return;
      }
      if (e.key === 'End') {
        goToSlide(SLIDES.length - 1);
        e.preventDefault();
        return;
      }
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) go(1);
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) go(-1);
      else return;
      e.preventDefault();
    };

    let ch;
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel('expensetracker-deck');
      ch.onmessage = (e) => {
        if (e.data?.type === 'nav') go(e.data.dir);
        else if (e.data?.type === 'hello') {
          ch.postMessage({ type: 'sync', current: currentRef.current, step: step.current });
        }
      };
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      ch?.close();
    };
  }, [showStep]);

  // Sincroniza diapositiva y paso actual con la ventana de presentador.
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const ch = new BroadcastChannel('expensetracker-deck');
    ch.postMessage({ type: 'sync', current, step: stepView });
    return () => ch.close();
  }, [current, stepView]);

  return (
    <>
      {/* Hilos tenues interpolados con el scroll continuo: acompañan el lado libre y se cierran/atenúan en escenas densas. */}
      <WebThreads
        className="backdrop"
        colors={['#0057ff', '#6aa8ff']}
        coreColor="#0057ff"
        lightMode
        threadCount={10}
        {...THREAD_POSES[0]}
        getShape={getThreadShape}
        speed={0.1}
        glow={0.014}
        falloff={0.75}
        thickness={0.9}
        shimmer
        fade={0}
        grain={0}
        mouseInteraction={false}
        pulseOnClick={false}
      />
      <Suspense fallback={null}>
        <Stage progress={progress} step={step} stepView={current === INDICES.requests ? stepView : 0} indices={INDICES} vibrationTrigger={vibrationTrigger} />
      </Suspense>
      <main ref={track} className="track">
        {SLIDES.map((s, i) => (
          <Slide
            key={s.id}
            slide={s}
            index={i}
            step={i === current ? stepView : 0}
            onStep={showStep}
            onVibrate={handleVibrate}
          />
        ))}
      </main>
      {notesOpen && (
        <PresenterDrawer
          current={current}
          step={stepView}
          onClose={() => setNotesOpen(false)}
        />
      )}
      <footer className="hud">
        <span>
          {String(current + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
        </span>
        <div className="bar">
          <div style={{ width: `${(current / (SLIDES.length - 1)) * 100}%` }} />
        </div>
        <button
          type="button"
          className="hud-btn"
          onClick={() => setNotesOpen((open) => !open)}
          aria-expanded={notesOpen}
        >
          Guion (N)
        </button>
        <span>↑ ↓ o rueda</span>
      </footer>
    </>
  );
}

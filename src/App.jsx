import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Slide from './Slide.jsx';
import { SLIDES } from './slides.jsx';
import { stepKey } from './stepper.js';
import { PresenterDrawer, PresenterWindow } from './Presenter.jsx';
import WebThreads from './WebThreads.jsx';
import { threadShape } from './threadShape.js';

const Stage = lazy(() => import('./scene/Stage.jsx'));

const INDICES = {
  reactRn: SLIDES.findIndex((s) => s.id === 'react-vs-rn'),
  camera: SLIDES.findIndex((s) => s.id === 'camara-permisos'),
  neural: SLIDES.findIndex((s) => s.id === 'red-neuronal'),
  flow: SLIDES.findIndex((s) => s.id === 'flujo'),
  requests: SLIDES.findIndex((s) => s.id === 'peticiones'),
  vibration: SLIDES.findIndex((s) => s.id === 'vibracion'),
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

  useEffect(() => {
    const el = track.current;
    // La rueda vertical mueve el carril horizontal.
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    const onScroll = () => {
      if (!el.clientWidth) return;
      progress.current = el.scrollLeft / el.clientWidth;
      const rounded = Math.min(Math.max(Math.round(progress.current), 0), SLIDES.length - 1);
      // Cada diapositiva con pasos arranca en el primero.
      if (rounded !== currentRef.current) showStep(0);
      currentRef.current = rounded;
      setCurrent(rounded);
    };

    let target = 0;
    const go = (dir) => {
      if (Math.abs(progress.current - target) > 1) target = Math.round(progress.current);
      // Quieto sobre una diapositiva con pasos (escáner, peticiones): primero recorre sus pasos.
      const here = Math.round(progress.current);
      const steps = SLIDES[here]?.steps;
      if (steps && Math.abs(progress.current - here) < 0.05) {
        target = here;
        const next = stepKey(step.current, dir, steps.length);
        if (!next.move) return showStep(next.step);
      }
      target = Math.min(Math.max(target + dir, 0), SLIDES.length - 1);
      el.scrollTo({ left: target * el.clientWidth, behavior: 'smooth' });
    };

    const goToSlide = (idx) => {
      target = Math.min(Math.max(idx, 0), SLIDES.length - 1);
      el.scrollTo({ left: target * el.clientWidth, behavior: 'smooth' });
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
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) go(1);
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) go(-1);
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

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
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
      {/* Hilos tenues en diagonal a 45°: se cierran en diapositivas impares y abren un escalón más en cada par. */}
      <WebThreads
        className="backdrop"
        colors={['#0057ff', '#6aa8ff']}
        coreColor="#0057ff"
        lightMode
        threadCount={10}
        {...threadShape(current, SLIDES[current]?.quietThreads)}
        position={0.5}
        angle={45}
        speed={0.1}
        glow={0.014}
        falloff={0.75}
        thickness={0.9}
        opacity={0.35}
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
        <span>← → o rueda</span>
      </footer>
    </>
  );
}

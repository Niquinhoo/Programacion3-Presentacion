import { useEffect, useRef, useState } from 'react';
import Stage from './scene/Stage.jsx';
import Slide from './Slide.jsx';
import { SLIDES } from './slides.jsx';

export default function App() {
  const track = useRef();
  const progress = useRef(0); // diapositiva actual como número continuo; la escena lo lee en cada frame
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = track.current;
    // La rueda vertical mueve el carril horizontal.
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    const onScroll = () => {
      progress.current = el.scrollLeft / el.clientWidth;
      setCurrent(Math.round(progress.current));
    };
    // Destino propio: varias teclas seguidas no se pierden aunque el scroll suave siga en curso.
    let target = 0;
    const go = (dir) => {
      if (Math.abs(progress.current - target) > 1) target = Math.round(progress.current);
      target = Math.min(Math.max(target + dir, 0), SLIDES.length - 1);
      el.scrollTo({ left: target * el.clientWidth, behavior: 'smooth' });
    };
    const onKey = (e) => {
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) go(1);
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) go(-1);
      else return;
      e.preventDefault();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <>
      <Stage progress={progress} />
      <main ref={track} className="track">
        {SLIDES.map((s, i) => (
          <Slide key={s.id} slide={s} index={i} />
        ))}
      </main>
      <footer className="hud">
        <span>
          {String(current + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
        </span>
        <div className="bar">
          <div style={{ width: `${(current / (SLIDES.length - 1)) * 100}%` }} />
        </div>
        <span>← → o rueda</span>
      </footer>
    </>
  );
}

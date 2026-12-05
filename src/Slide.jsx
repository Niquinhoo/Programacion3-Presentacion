import { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Al entrar en pantalla, anime.js escalona la aparición del texto.
// Si la diapositiva tiene pasos, `step` marca el activo: el teléfono muestra su clip y acá se resalta y se explica.
export default function Slide({ slide, index, step, onStep }) {
  const ref = useRef();
  const detail = useRef();

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || reducedMotion()) return;
        animate(el.querySelectorAll('.reveal, li, tr'), {
          opacity: [0, 1],
          translateY: [28, 0],
          delay: stagger(70),
          duration: 700,
          ease: 'outExpo',
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Cambio de paso: el texto entra de costado, como el carril.
  useEffect(() => {
    if (!slide.steps || reducedMotion()) return;
    animate(detail.current, { opacity: [0, 1], translateX: [24, 0], duration: 450, ease: 'outExpo' });
  }, [slide.steps, step]);

  return (
    <section ref={ref} className={`slide side-${slide.side}`} aria-label={slide.title} data-index={index}>
      <div className="copy">
        <span className="kicker reveal">{slide.kicker}</span>
        <h1 className="reveal">{slide.title}</h1>
        {slide.steps && (
          <>
            <div className="steps" role="tablist" aria-label="Pasos">
              {slide.steps.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  role="tab"
                  aria-selected={i === step}
                  className={`step reveal${i === step ? ' active' : ''}`}
                  onClick={() => onStep(i)}
                >
                  {i + 1}. {s.label}
                </button>
              ))}
            </div>
            <p ref={detail} className="step-detail" aria-live="polite">{slide.steps[step].text}</p>
          </>
        )}
        <div className="body reveal">{slide.body}</div>
      </div>
    </section>
  );
}

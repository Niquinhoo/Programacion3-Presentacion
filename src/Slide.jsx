import { useEffect, useRef } from 'react';
import { animate, createTimeline, stagger } from 'animejs';

// Al entrar en pantalla, anime.js escalona la aparición del texto y, si hay pasos, los recorre.
export default function Slide({ slide, index }) {
  const ref = useRef();

  useEffect(() => {
    const el = ref.current;
    let loop;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return loop?.pause();
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        animate(el.querySelectorAll('.reveal, li, tr'), {
          opacity: [0, 1],
          translateY: [28, 0],
          delay: stagger(70),
          duration: 700,
          ease: 'outExpo',
        });
        const steps = el.querySelectorAll('.step');
        if (!steps.length) return;
        loop?.revert();
        loop = createTimeline({ loop: true });
        steps.forEach((s) => {
          loop.add(s, { backgroundColor: ['#FFFFFF', '#0057FF'], color: ['#0B1220', '#FFFFFF'], duration: 350 });
          loop.add(s, { backgroundColor: '#FFFFFF', color: '#0B1220', duration: 350, delay: 600 });
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      loop?.revert();
    };
  }, []);

  return (
    <section ref={ref} className={`slide side-${slide.side}`} aria-label={slide.title} data-index={index}>
      <div className="copy">
        <span className="kicker reveal">{slide.kicker}</span>
        <h1 className="reveal">{slide.title}</h1>
        {slide.steps && (
          <div className="steps">
            {slide.steps.map((s, i) => (
              <span key={s} className="step reveal">
                {i + 1}. {s}
              </span>
            ))}
          </div>
        )}
        <div className="body reveal">{slide.body}</div>
      </div>
    </section>
  );
}

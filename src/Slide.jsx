import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { patternDuration } from './scene/vibration.js';
import { clampStep } from './stepper.js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const KEYWORDS = new Set(['export', 'const', 'let', 'for', 'if', 'else', 'await', 'new']);
const TOKEN_RE = /(\/\/[^\n]*|'[^']*'|\b(?:export|const|let|for|if|else|await|new)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_$][\w$]*(?=\())/g;

function highlightCode(source) {
  return source.split('\n').map((line, li) => {
    const parts = [];
    let last = 0;
    for (const match of line.matchAll(TOKEN_RE)) {
      if (match.index > last) parts.push(line.slice(last, match.index));
      const tok = match[0];
      let cls = 'tok-fn';
      if (tok.startsWith('//')) cls = 'tok-com';
      else if (tok.startsWith("'")) cls = 'tok-str';
      else if (KEYWORDS.has(tok)) cls = 'tok-kw';
      else if (/^\d/.test(tok)) cls = 'tok-num';
      parts.push(<span key={`${li}-${match.index}`} className={cls}>{tok}</span>);
      last = match.index + tok.length;
    }
    if (last < line.length) parts.push(line.slice(last));
    return (
      <span key={li} className="code-line">
        {parts.length ? parts : ' '}
      </span>
    );
  });
}

function buildPulseBars(pattern) {
  const total = patternDuration(pattern);
  if (total <= 0) return [];
  const bars = [];
  let cursor = 0;
  for (let i = 0; i < pattern.length; i += 1) {
    const dur = Math.max(0, Number(pattern[i]) || 0);
    if (i % 2 === 0 && dur > 0) {
      bars.push({
        x: (cursor / total) * 100,
        w: Math.max(2, (dur / total) * 100),
      });
    }
    cursor += dur;
  }
  return bars;
}

// Al entrar en pantalla, anime.js escalona la aparición del texto.
// Si la diapositiva tiene pasos, `step` marca el activo: el teléfono muestra su clip y acá se resalta y se explica.
export default function Slide({ slide, index, step, onStep, onVibrate }) {
  const ref = useRef();
  const detail = useRef();
  const codePanel = useRef();
  const waveRef = useRef();
  const [vibIndex, setVibIndex] = useState(0);
  const [codeIndex, setCodeIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || reducedMotion()) return;
        animate(el.querySelectorAll('.reveal, li, tr, .sprint-row, .pillar, .metric, .versus-row, .code-panel'), {
          opacity: [0, 1],
          translateY: [24, 0],
          delay: stagger(55),
          duration: 620,
          ease: 'outExpo',
        });
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const safeStep = clampStep(step, slide.steps?.length ?? 0);
  const activeStep = slide.steps?.[safeStep];

  // Cambio de paso: el texto entra desde abajo, acompañando el flujo vertical.
  useEffect(() => {
    if (!slide.steps?.length || !detail.current || reducedMotion()) return;
    animate(detail.current, { opacity: [0, 1], translateY: [18, 0], duration: 450, ease: 'outExpo' });
  }, [slide.steps, safeStep]);

  const activeVib = slide.vibrationPatterns?.[vibIndex];
  const vibBars = activeVib ? buildPulseBars(activeVib.pattern) : [];
  const activeCode = slide.codeTabs?.[codeIndex];

  const handleVibrateClick = (i, item) => {
    setVibIndex(i);
    onVibrate?.(item.pattern);
    if (!reducedMotion() && waveRef.current) {
      animate(waveRef.current.querySelectorAll('rect.pulse'), {
        scaleY: [0.35, 1],
        opacity: [0.4, 1],
        delay: stagger(45),
        duration: 360,
        ease: 'outBack',
      });
    }
  };

  const handleCodeTab = (i) => {
    setCodeIndex(i);
    if (!reducedMotion() && codePanel.current) {
      animate(codePanel.current, {
        opacity: [0.5, 1],
        translateY: [8, 0],
        duration: 320,
        ease: 'outExpo',
      });
    }
  };

  return (
    <section ref={ref} className={`slide side-${slide.side}`} aria-label={slide.title} data-index={index}>
      <div className="copy">
        {slide.kicker && <span className="kicker reveal">{slide.kicker}</span>}
        <h1 className="reveal">{slide.title}</h1>
        {slide.steps?.length > 0 && activeStep && (
          <>
            <div className="steps" role="tablist" aria-label="Pasos">
              {slide.steps.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  role="tab"
                  aria-selected={i === safeStep}
                  className={`step reveal${i === safeStep ? ' active' : ''}`}
                  onClick={() => onStep(i)}
                >
                  {i + 1}. {s.label}
                </button>
              ))}
            </div>
            <p ref={detail} className="step-detail" aria-live="polite">{activeStep.text}</p>
          </>
        )}
        {slide.codeTabs && activeCode && (
          <div className="reveal">
            <div className="code-tabs" role="tablist" aria-label="Archivos reales de la cámara">
              {slide.codeTabs.map((tab, i) => (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={i === codeIndex}
                  className={`step${i === codeIndex ? ' active' : ''}`}
                  onClick={() => handleCodeTab(i)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="code-panel" ref={codePanel}>
              <div className="code-head">
                <span className="code-path">{activeCode.path}</span>
                <span className="code-badge">{activeCode.badge}</span>
              </div>
              <pre className="code-body">
                <code>{highlightCode(activeCode.code)}</code>
              </pre>
            </div>
            <p className="note" style={{ marginTop: '0.6rem', marginBottom: 0 }}>{activeCode.note}</p>
          </div>
        )}
        {slide.vibrationPatterns && activeVib && (
          <div className="reveal">
            <div className="vib-controls" role="group" aria-label="Patrones de vibración">
              {slide.vibrationPatterns.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={`step${i === vibIndex ? ' active' : ''}`}
                  onClick={() => handleVibrateClick(i, item)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="vib-wave" ref={waveRef}>
              <div className="vib-wave-head">
                <strong>{activeVib.label}</strong>
                <span>[{activeVib.pattern.join(', ')}] ms</span>
              </div>
              <svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="24" x2="100" y2="24" stroke="#dfe3ea" strokeWidth="1" />
                {vibBars.map((b, i) => (
                  <rect
                    key={i}
                    className="pulse"
                    x={b.x}
                    y="3"
                    width={b.w}
                    height="19"
                    rx="1.5"
                    fill="#0057ff"
                    style={{ transformOrigin: 'center bottom' }}
                  />
                ))}
              </svg>
              <p className="vib-wave-desc">{activeVib.desc}</p>
            </div>
          </div>
        )}
        {slide.body && <div className="body reveal">{slide.body}</div>}
      </div>
    </section>
  );
}

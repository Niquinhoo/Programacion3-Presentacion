import { useEffect, useState } from 'react';
import { SLIDE_IDS, SPEECH } from './speech.js';

function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function useElapsedTimer(initialRunning = false) {
  const [running, setRunning] = useState(initialRunning);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  return {
    elapsed,
    running,
    toggle: () => setRunning((r) => !r),
    reset: () => setElapsed(0),
  };
}

function resolveSpeech(current, step) {
  const id = SLIDE_IDS[current] || SLIDE_IDS[0];
  const entry = SPEECH[id];
  const stepEntry = id === 'flujo' && entry.stepSpeeches ? entry.stepSpeeches[step] : null;
  const nextId = SLIDE_IDS[current + 1];
  const nextEntry = nextId ? SPEECH[nextId] : null;
  return { id, entry, stepEntry, nextEntry };
}

export function PresenterDrawer({ current, step, onClose }) {
  const timer = useElapsedTimer(false);
  const { entry, stepEntry, nextEntry } = resolveSpeech(current, step);

  const openWindow = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('presenter', '1');
    window.open(url.toString(), 'expensetracker-presenter', 'width=980,height=640');
  };

  return (
    <aside className="presenter-drawer" aria-label="Notas del presentador">
      <div className="presenter-top">
        <div>
          <span className="kicker" style={{ display: 'inline', marginRight: '0.6rem' }}>
            {String(current + 1).padStart(2, '0')} / {SLIDE_IDS.length}
          </span>
          <strong>{stepEntry ? `${entry.title} — ${stepEntry.label}` : entry.title}</strong>
        </div>
        <div className="presenter-actions">
          <span className="presenter-timer">
            {formatSec(timer.elapsed)} / ~{formatSec(stepEntry ? stepEntry.durationSec : entry.durationSec)}
          </span>
          <button type="button" className="hud-btn" onClick={timer.toggle}>
            {timer.running ? 'Pausar' : 'Iniciar reloj'}
          </button>
          <button type="button" className="hud-btn" onClick={timer.reset}>
            Reiniciar
          </button>
          <button type="button" className="hud-btn" onClick={openWindow}>
            Ventana aparte ↗
          </button>
          <button type="button" className="hud-btn" onClick={onClose}>
            Cerrar (Esc)
          </button>
        </div>
      </div>

      <p className="presenter-speech">{stepEntry ? stepEntry.speech : entry.speech}</p>

      <div className="presenter-tags">
        {entry.theory.map((t) => (
          <span key={t} className="presenter-tag">{t}</span>
        ))}
      </div>

      <p className="presenter-cue">
        <b>En pantalla:</b> {stepEntry ? stepEntry.cue : entry.cue}
        {nextEntry ? ` · Siguiente: ${nextEntry.title}` : ' · Última diapositiva'}
      </p>
    </aside>
  );
}

export function PresenterWindow() {
  const [state, setState] = useState({ current: 0, step: 0 });
  const timer = useElapsedTimer(true);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const ch = new BroadcastChannel('expensetracker-deck');
    ch.onmessage = (e) => {
      if (e.data?.type === 'sync') {
        setState({ current: e.data.current ?? 0, step: e.data.step ?? 0 });
      }
    };
    ch.postMessage({ type: 'hello' });
    return () => ch.close();
  }, []);

  const sendNav = (dir) => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('expensetracker-deck');
    ch.postMessage({ type: 'nav', dir });
    ch.close();
  };

  const { entry, stepEntry, nextEntry } = resolveSpeech(state.current, state.step);

  return (
    <main className="presenter-window">
      <div className="presenter-top">
        <div>
          <span className="kicker">Modo Presentador · ExpenseTracker</span>
          <strong style={{ fontSize: '1.15rem' }}>
            Diapositiva {String(state.current + 1).padStart(2, '0')} / {SLIDE_IDS.length}
            {stepEntry ? ` · ${stepEntry.label}` : ''}
          </strong>
        </div>
        <div className="presenter-actions">
          <span className="presenter-timer">
            Tiempo total: {formatSec(timer.elapsed)} · Bloque ~{formatSec(stepEntry ? stepEntry.durationSec : entry.durationSec)}
          </span>
          <button type="button" className="hud-btn" onClick={timer.toggle}>
            {timer.running ? 'Pausar' : 'Reanudar'}
          </button>
          <button type="button" className="hud-btn" onClick={timer.reset}>
            Reiniciar
          </button>
          <button type="button" className="hud-btn" onClick={() => sendNav(-1)}>
            ← Anterior
          </button>
          <button type="button" className="hud-btn" onClick={() => sendNav(1)}>
            Siguiente →
          </button>
        </div>
      </div>

      <div className="presenter-grid">
        <section className="presenter-card">
          <span className="kicker">Guion oral</span>
          <h2>{stepEntry ? `${entry.title} — ${stepEntry.label}` : entry.title}</h2>
          <p className="presenter-speech">{stepEntry ? stepEntry.speech : entry.speech}</p>
          <p className="presenter-cue">
            <b>Acción / Escena:</b> {stepEntry ? stepEntry.cue : entry.cue}
          </p>
        </section>

        <section className="presenter-card">
          <span className="kicker">Respaldo teórico (UNViMe)</span>
          <div className="presenter-tags" style={{ marginTop: '0.6rem', marginBottom: '1rem' }}>
            {entry.theory.map((t) => (
              <span key={t} className="presenter-tag">{t}</span>
            ))}
          </div>
          <span className="kicker">A continuación</span>
          <h3 style={{ margin: '0.3rem 0 0.4rem', fontSize: '1.05rem' }}>
            {nextEntry ? nextEntry.title : 'Cierre y ronda de preguntas'}
          </h3>
          {nextEntry && (
            <p className="presenter-cue">{nextEntry.speech.slice(0, 170)}…</p>
          )}
        </section>
      </div>
    </main>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { finalChapters, finalReflection } from '../content/content';
import { sfx } from '../engine/audio';
import { drawNebula, drawPlanet, drawSpaceBg, drawSprite, drawStars, glow } from '../engine/draw';
import { C } from '../engine/palette';
import { ship } from '../engine/sprites';
import { PixelCanvas, type DrawFn } from '../components/PixelCanvas';
import './levels.css';
import { levelById } from '../content/levels';

const PLANETS: [string, string, string][] = [
  [C.lav, C.cyan, C.ultra], [C.gold, C.amber, C.purple], [C.pink, C.magenta, C.purple],
  [C.cyan, C.ultra, C.navy], [C.orchid, C.violet, C.mirage], [C.gold, C.pink, C.magenta],
];

/** What I Take With Me — the overall reflection told as a final flight, one log entry at a time. */
export function FinalJourney({ onClose, onComplete }: { onClose: () => void; onComplete: () => void }) {
  const paras = finalReflection.paragraphs;
  const [step, setStep] = useState(-1); // -1 = intro card
  const stepRef = useRef(step);
  stepRef.current = step;
  const shipX = useRef(0.08);
  const textRef = useRef<HTMLDivElement>(null);

  const next = useCallback(() => {
    if (stepRef.current >= paras.length - 1) { onComplete(); return; }
    sfx.select(); setStep((s) => s + 1);
  }, [paras.length, onComplete]);
  const prev = useCallback(() => { if (stepRef.current > -1) { sfx.blip(); setStep((s) => s - 1); } }, []);

  useEffect(() => { textRef.current?.scrollTo(0, 0); textRef.current?.focus({ preventScroll: true }); }, [step]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); sfx.close(); onClose(); }
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, onClose]);

  const draw: DrawFn = useCallback((ctx, w, h, t, dt) => {
    const s = stepRef.current;
    const target = 0.08 + ((s + 1) / paras.length) * 0.84;
    shipX.current += (target - shipX.current) * Math.min(1, dt * 1.5);
    drawSpaceBg(ctx, w, h);
    drawNebula(ctx, t * 10, 0, w, h, 1);
    drawStars(ctx, t * 30, 0, w, h, t, 1.5);
    // route of planets along the bottom
    const y = Math.round(h * 0.86);
    ctx.fillStyle = C.lav;
    for (let x = Math.round(w * 0.08); x < w * 0.92; x += 6) { ctx.globalAlpha = 0.35; ctx.fillRect(x, y, 2, 1); }
    ctx.globalAlpha = 1;
    PLANETS.forEach((cols, i) => {
      const px = w * (0.08 + ((i + 1) / paras.length) * 0.84);
      const reached = s >= i;
      if (reached) glow(ctx, px, y, 10, cols[1], 0.18);
      drawPlanet(ctx, px, y, reached ? 6 : 4, reached ? cols : ['#7A7F9E', '#4A4F70', '#262A44'], { seed: i + 1 });
    });
    const sx = Math.round(w * shipX.current) - 16, sy = Math.round(y - 22 + Math.sin(t * 2) * 2);
    if (Math.floor(t * 12) % 2) { ctx.fillStyle = C.gold; ctx.fillRect(sx - 1, sy + 7, 3, 2); }
    glow(ctx, sx + 16, sy + 7, 14, C.gold, 0.1);
    drawSprite(ctx, ship, sx, sy);
  }, [paras.length]);

  const last = step === paras.length - 1;
  return (
    <div className="journey" role="dialog" aria-modal="true" aria-label="What I Take With Me">
      <PixelCanvas draw={draw} target={170} />
      <header className="journey-head">
        <span className="tag">LEVEL {levelById('final').num}</span>
        <span className="journey-name">What I Take With Me</span>
        <button className="pbtn icon" onClick={() => { sfx.close(); onClose(); }} aria-label="Leave the flight">X</button>
      </header>
      <div className="journey-body">
        {step < 0 ? (
          <div className="log win gold intro" key="intro">
            <div className="tag">THE FINAL FLIGHT</div>
            <h2 className="log-title">{finalReflection.title}</h2>
            <p className="t-ui log-lead">Six log entries. Six planets. One journey through Introduction to Honors.</p>
            <button className="press-start" onClick={next} autoFocus><span className="tri">▶</span> Begin the flight</button>
          </div>
        ) : (
          <article className="log win" key={step}>
            <div className="log-meta"><span className="tag">LOG {String(step + 1).padStart(2, '0')} / {String(paras.length).padStart(2, '0')}</span><span className="log-chapter">{finalChapters[step]}</span></div>
            <div className="log-text read" ref={textRef} tabIndex={-1}><p>{paras[step]}</p></div>
            <div className="log-nav">
              <button className="pbtn sm" onClick={prev}>◀ Back</button>
              <div className="log-dots" aria-hidden="true">{paras.map((_, i) => <span key={i} className={i <= step ? 'on' : ''} />)}</div>
              <button className={`pbtn ${last ? 'gold' : ''}`} onClick={next}>{last ? 'Complete the mission ★' : 'Continue ▶'}</button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

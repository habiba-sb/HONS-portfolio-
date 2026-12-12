import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { manifesto } from '../content/content';
import { sfx } from '../engine/audio';
import { drawNebula, drawStars } from '../engine/draw';
import { isRead, useProgress } from '../engine/progress';
import { PixelCanvas, type DrawFn } from '../components/PixelCanvas';
import { Window } from '../components/Window';
import './levels.css';
import { levelById } from '../content/levels';

// One star per manifesto section; colours from the palette.
const STARS = [
  { c1: '#C8D4F6', c2: '#6EC9E8', c3: '#2140AB' },
  { c1: '#FFF1CC', c2: '#F6D48F', c3: '#C051A5' },
  { c1: '#C8D4F6', c2: '#2140AB', c3: '#0B1C3B' },
  { c1: '#FBD5E3', c2: '#EA9BBC', c3: '#C051A5' },
  { c1: '#F1D4FA', c2: '#D58BE8', c3: '#7046A7' },
  { c1: '#FFF1CC', c2: '#EA9BBC', c3: '#7A4BA8' },
];
const WIDE = [[100, 400], [270, 180], [430, 390], [590, 170], [750, 390], [900, 190]];
const TALL = [[150, 90], [450, 230], [150, 400], [450, 560], [150, 730], [450, 880]];

// Floating quotes, quoted directly from the manifesto.
const QUOTES = [
  'the people we meet, the bonds we build, and the love we share are among the most meaningful parts of life.',
  'talent and natural ability can take you far, but dedication and consistency can take you further.',
  'I dream of leaving it a little better than I found it.',
  'personal growth is not about having everything figured out; it is about continuously trying to become better.',
];

function Label({ n, title, above }: { n: number; title: string; above: boolean }) {
  const words = `${n}. ${title}`.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 18 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  lines.push(cur);
  const lh = 26;
  const y0 = above ? -54 - (lines.length - 1) * lh : 66;
  return <text className="nlabel">{lines.map((l, i) => <tspan key={i} x="0" y={y0 + i * lh}>{l}</tspan>)}</text>;
}

/** The Inner Universe — the Personal Manifesto as a constellation of six stars. */
export function InnerUniverse({ onClose, onRead }: { onClose: () => void; onRead: (n: number) => void }) {
  const p = useProgress();
  const [sel, setSel] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
  useLayoutEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setTall(el.clientWidth / el.clientHeight < 1.1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const open = useCallback((i: number) => { sfx.open(); setSel(i); onRead(i + 1); }, [onRead]);
  const charted = manifesto.sections.filter((_, i) => isRead(p, 'inner', `m${i + 1}`)).length;
  const pts = tall ? TALL : WIDE;
  const vb = tall ? '0 0 600 1000' : '0 0 1000 540';
  const draw: DrawFn = useCallback((ctx, w, h, t) => { ctx.fillStyle = '#0B0E22'; ctx.fillRect(0, 0, w, h); drawNebula(ctx, t * 2, t, w, h, 1); drawStars(ctx, t * 3, 0, w, h, t); }, []);
  const readerRef = useRef<HTMLDivElement>(null);
  useEffect(() => { readerRef.current?.scrollTo(0, 0); }, [sel]);

  return (
    <Window title={manifesto.title} tag={`LEVEL ${levelById('inner').num}`} onClose={onClose} className="inner-window" escCloses={() => { if (sel !== null) { setSel(null); return false; } return true; }}
      footer={<><span className="t-ui charted">★ {charted} / 6 stars charted</span><span className="t-ui muted">Select a star to read that part of my manifesto</span></>}>
      <div className="sky" ref={box}>
        <PixelCanvas draw={draw} target={160} />
        {!tall && QUOTES.map((q, i) => <div key={i} className={`float-quote q${i}`} aria-hidden="true">“…{q}”</div>)}
        <svg className={`constellation ${tall ? 'tall' : ''}`} viewBox={vb} preserveAspectRatio="xMidYMid meet">
          <defs>
            {STARS.map((s, i) => (
              <radialGradient key={i} id={`sg${i}`} cx="35%" cy="32%" r="70%">
                <stop offset="0" stopColor={s.c1} /><stop offset="0.45" stopColor={s.c2} /><stop offset="1" stopColor={s.c3} />
              </radialGradient>
            ))}
          </defs>
          {pts.slice(1).map(([x, y], i) => {
            const lit = isRead(p, 'inner', `m${i + 1}`) && isRead(p, 'inner', `m${i + 2}`);
            return <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={x} y2={y} className={`link ${lit ? 'lit' : ''}`} />;
          })}
          {manifesto.sections.map((s, i) => {
            const [x, y] = pts[i];
            const read = isRead(p, 'inner', `m${i + 1}`);
            return (
              <g key={i} className={`node ${read ? 'read' : ''}`} transform={`translate(${x} ${y})`} tabIndex={0} role="button"
                aria-label={`${s.n}. ${s.title}${read ? ' (read)' : ''}`}
                onClick={() => open(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }}>
                <circle r="58" className="halo" style={{ fill: STARS[i].c2 }} />
                <circle r="34" fill={`url(#sg${i})`} className="orb" />
                {read && <path d="M0,-12 L3,-3 L12,-3 L5,3 L8,12 L0,6 L-8,12 L-5,3 L-12,-3 L-3,-3Z" className="starmark" />}
                <Label n={s.n} title={s.title} above={!tall && y < 300} />
              </g>
            );
          })}
        </svg>
        {sel !== null && (
          <div className="reader-wrap" onClick={(e) => { if (e.target === e.currentTarget) setSel(null); }}>
            <article className="reader win gold" ref={readerRef} aria-live="polite">
              <div className="tag">STAR {manifesto.sections[sel].n} OF 6</div>
              <h3 className="reader-title">{manifesto.sections[sel].title}</h3>
              <div className="read">{manifesto.sections[sel].paragraphs.map((t, i) => <p key={i}>{t}</p>)}</div>
              <div className="reader-nav">
                <button className="pbtn sm" disabled={sel === 0} onClick={() => open(sel - 1)}>◀ Previous star</button>
                <button className="pbtn sm" onClick={() => setSel(null)}>Back to the sky</button>
                <button className="pbtn sm gold" disabled={sel === 5} onClick={() => open(sel + 1)}>Next star ▶</button>
              </div>
            </article>
          </div>
        )}
      </div>
    </Window>
  );
}

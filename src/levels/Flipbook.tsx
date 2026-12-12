import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { interviewMeta, interviewPages, type Block, type Page } from '../content/interview';
import { site } from '../content/site';
import { sfx } from '../engine/audio';
import { Window } from '../components/Window';
import './flipbook.css';
import { levelById } from '../content/levels';

const RATIO = 930 / 1315; // page width / height of the original report
const N = interviewPages.length;
const LAST_CONTENT = N - 2;  // the conclusion page

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case 'h': return <h3 className="mg-h">{b.n !== undefined && <span className="mg-num">{b.n}</span>}{b.text}</h3>;
    case 'sub': return <h4 className="mg-sub">{b.text}</h4>;
    case 'p': return <p className="mg-p">{b.text}</p>;
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul';
      return <L className={`mg-list ${b.boxed ? 'boxed' : ''}`}>{b.items.map((i) => <li key={i}>{i}</li>)}</L>;
    }
    case 'timeline': return (
      <ol className="mg-timeline">{b.items.map((i) => (
        <li key={i.when + i.role}><span className="when">{i.when}</span> <span className="role">{i.role}</span>{i.note && <span className="note">{i.note}</span>}</li>
      ))}</ol>
    );
    case 'qa': return <div className="mg-qa"><div className="q">{b.q}</div>{b.a.map((a) => <p key={a}>{a}</p>)}</div>;
    case 'img': return (
      <figure className={`mg-img ${b.round ? 'round' : ''} ${b.float ? 'float' : ''}`}>
        <img src={b.src} alt={b.alt} loading="lazy" draggable={false} />
        {b.caption && <figcaption>{b.caption}</figcaption>}
      </figure>
    );
    case 'photos': return (
      <figure className="mg-photos">
        <div className="grid">{b.items.map((p, i) => <img key={p.src} className={`p${i}`} src={p.src} alt={p.alt} loading="lazy" draggable={false} />)}</div>
        <figcaption>{b.caption}</figcaption>
      </figure>
    );
    case 'defs': return <dl className="mg-defs">{b.items.map((d) => <div key={d.term}><dt>{d.term}</dt> <dd>{d.text}</dd></div>)}</dl>;
  }
}

function PageView({ page, index }: { page: Page; index: number }) {
  if (page.kind === 'cover') return (
    <div className="mg-page cover">
      <div className="deco c1" /><div className="deco c2" /><div className="deco c3" />
      <div className="cover-inner">
        <div className="cover-kicker">HONS 102 · {site.term}</div>
        <h3 className="cover-title">{interviewMeta.title.map((t) => <span key={t}>{t}</span>)}</h3>
        <div className="cover-bar" />
        <div className="cover-sub">{interviewMeta.subtitle}</div>
        <div className="cover-role">{interviewMeta.role}</div>
        <img className="cover-img" src={interviewMeta.cover} alt="The Emerson building" draggable={false} />
        <div className="cover-by">{interviewMeta.preparedBy.map((l) => <div key={l}>{l}</div>)}</div>
      </div>
    </div>
  );
  if (page.kind === 'back') return (
    <div className="mg-page back">
      <div className="deco c1" /><div className="deco c2" />
      <div className="back-inner">
        <div className="back-badge">HONS<br />102</div>
        <div className="back-line">Entrepreneurial Interview Report</div>
        <div className="back-small">Prepared by Habiba Balboul · {interviewMeta.preparedBy[3]}</div>
      </div>
    </div>
  );
  return (
    <div className={`mg-page ${index % 2 ? 'left' : 'right'}`}>
      <div className="deco q1" /><div className="deco q2" />
      <div className="mg-inner">{page.blocks.map((b, i) => <BlockView key={i} b={b} />)}</div>
      <div className="mg-folio">{index}</div>
    </div>
  );
}

/** Beyond the Classroom — the interview report as an in-game flipbook. */
export function FlipbookPanel({ onClose, onFinished }: { onClose: () => void; onFinished: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [page, setPage] = useState(0);
  const [turning, setTurning] = useState<number | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const spread = size.w >= 720 && size.w / size.h > 1.05;
  const pageH = Math.floor(spread ? Math.min(size.h, size.w / 2 / RATIO) : Math.min(size.h, size.w / RATIO));
  const pageW = Math.floor(pageH * RATIO);
  const L = N / 2;
  const f = Math.floor((page + 1) / 2); // spread: leaves turned

  const atStart = spread ? f === 0 : page === 0;
  const atEnd = spread ? f === L : page === N - 1;

  useEffect(() => { if ((spread && f >= L - 1) || (!spread && page >= LAST_CONTENT)) onFinished(); }, [page, f, spread, L, onFinished]);

  const turn = useCallback((dir: 1 | -1) => {
    if (dir > 0 && atEnd) return;
    if (dir < 0 && atStart) return;
    sfx.page();
    if (spread) {
      const nf = f + dir;
      setTurning(dir > 0 ? f : nf);
      setPage(dir > 0 ? 2 * f + 1 : Math.max(0, 2 * nf - 1));
    } else {
      setTurning(dir > 0 ? page : page - 1);
      setPage(page + dir);
    }
  }, [atEnd, atStart, spread, f, page]);

  useEffect(() => {
    if (turning === null) return;
    const t = window.setTimeout(() => setTurning(null), 950);
    return () => clearTimeout(t);
  }, [turning, page]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); turn(1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turn]);

  // leaves
  const leaves = spread
    ? Array.from({ length: L }, (_, i) => ({ front: 2 * i, back: 2 * i + 1, flipped: i < f }))
    : Array.from({ length: N }, (_, i) => ({ front: i, back: -1, flipped: i < page }));
  const count = leaves.length;

  // centre the closed book (cover only / back only) in spread mode
  const shift = spread ? (f === 0 ? -pageW / 2 : f === L ? pageW / 2 : 0) : 0;
  const counter = spread
    ? (f === 0 ? `Cover · 1 / ${N}` : f === L ? `Back cover · ${N} / ${N}` : `Pages ${2 * f}–${2 * f + 1} / ${N}`)
    : `Page ${page + 1} / ${N}`;

  return (
    <Window title={levelById('interview').name} tag={`LEVEL ${levelById('interview').num}`} onClose={onClose} className="flip-window" footer={
      <>
        <button className="pbtn sm" onClick={() => turn(-1)} disabled={atStart}>◀ Prev</button>
        <span className="flip-counter t-ui" aria-live="polite">{counter}</span>
        <button className="pbtn sm gold" onClick={() => turn(1)} disabled={atEnd}>Next ▶</button>
      </>
    }>
      <div
        className="flip-stage"
        ref={stage}
        onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s = swipe.current; swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x, dy = e.clientY - s.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
        }}
      >
        <div className={`book ${spread ? 'spread' : 'single'}`} style={{ width: spread ? pageW * 2 : pageW, height: pageH, transform: `translateX(${shift}px)`, '--pw': `${pageW}px` } as React.CSSProperties}>
          {spread && <div className="book-shadow" style={{ left: f === 0 ? pageW : 0, width: f === 0 || f === L ? pageW : pageW * 2 }} />}
          <div className="leaves">
            {leaves.map((lf, i) => {
              const z = i === turning ? count + 10 : lf.flipped ? i + 1 : count - i;
              const hidden = !spread && lf.flipped && i !== turning;
              return (
                <div key={`${spread}-${i}`} className={`leaf ${lf.flipped ? 'flipped' : ''} ${i === turning ? 'turning' : ''}`}
                  style={{ zIndex: z, width: pageW, height: pageH, left: spread ? pageW : 0, visibility: hidden ? 'hidden' : undefined }}
                  aria-hidden={!(lf.flipped ? false : (spread ? i === f : i === page)) && !(spread && lf.flipped && i === f - 1)}>
                  <div className="face front"><PageView page={interviewPages[lf.front]} index={lf.front} /></div>
                  <div className="face back">{lf.back >= 0 ? <PageView page={interviewPages[lf.back]} index={lf.back} /> : <div className="mg-page blank" />}</div>
                </div>
              );
            })}
          </div>
          {!atEnd && <button className="corner next" onClick={() => turn(1)} aria-label="Next page" />}
          {!atStart && spread && f < L && <button className="corner prev" onClick={() => turn(-1)} aria-label="Previous page" />}
        </div>
      </div>
      <p className="flip-hint t-ui">{spread ? 'Use ◀ ▶, the arrow keys or click a page corner to turn pages.' : 'Swipe or use ◀ ▶ to turn pages. Scroll a page to read all of it.'}</p>
    </Window>
  );
}

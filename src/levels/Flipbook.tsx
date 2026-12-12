import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { interviewMeta, interviewPages, type Block, type Page } from '../content/interview';
import { site } from '../content/site';
import { sfx } from '../engine/audio';
import { Window } from '../components/Window';
import './flipbook.css';
import { levelById } from '../content/levels';

const RATIO = 930 / 1315; // page width / height of the original report
// Every page is laid out once at this fixed design size and then scaled to fit the screen,
// so line breaks and positions are identical on every device ("everything stays in place").
const DW = 420;
const DH = Math.round(DW / RATIO);

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case 'h': return <h3 className="mg-h">{b.n !== undefined && <span className="mg-num">{b.n}</span>}{b.text}</h3>;
    case 'sub': return <h4 className="mg-sub">{b.text}</h4>;
    case 'p': return <p className={`mg-p ${b.cont ? 'cont' : ''}`}>{b.text}</p>;
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul';
      return <L className={`mg-list ${b.boxed ? 'boxed' : ''}`} start={b.ordered ? b.start : undefined}>{b.items.map((i) => <li key={i}>{i}</li>)}</L>;
    }
    case 'timeline': return (
      <ol className="mg-timeline">{b.items.map((i) => (
        <li key={i.when + i.role}><span className="when">{i.when}</span> <span className="role">{i.role}</span>{i.note && <span className="note">{i.note}</span>}</li>
      ))}</ol>
    );
    case 'qa': return <div className={`mg-qa ${b.q ? '' : 'cont'}`}>{b.q && <div className="q">{b.q}</div>}{b.a.map((a) => <p key={a}>{a}</p>)}</div>;
    case 'img': return (
      <figure className={`mg-img ${b.round ? 'round' : ''} ${b.float ? 'float' : ''}`}>
        <img src={b.src} alt={b.alt} loading="lazy" draggable={false} style={b.h ? { height: b.h } : undefined} />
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


// ---------- automatic pagination ----------
const isBreakBefore = (b: Block) => b.t === 'h' || b.t === 'photos';
type Piece = Block | null;

/** Splits a block so that its first part fits; returns [head, tail] (either may be null). */
function splitBlock(b: Block, fits: (b: Block) => boolean): [Piece, Piece] {
  if (b.t === 'p') {
    const words = b.text.split(' ');
    if (words.length < 24) return [null, b];
    let lo = 12, hi = words.length - 10, best = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (fits({ ...b, text: words.slice(0, mid).join(' ') })) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (!best) return [null, b];
    return [{ ...b, text: words.slice(0, best).join(' ') }, { t: 'p', text: words.slice(best).join(' '), cont: true }];
  }
  const byItems = <T,>(items: T[], make: (it: T[], offset: number) => Block): [Piece, Piece] => {
    let k = 0;
    while (k < items.length - 1 && fits(make(items.slice(0, k + 1), 0))) k++;
    return k === 0 ? [null, b] : [make(items.slice(0, k), 0), make(items.slice(k), k)];
  };
  if (b.t === 'qa' && b.a.length === 1) {
    // split a long answer across pages: the question stays with the first part
    const words = b.a[0].split(' ');
    if (words.length < 30) return [null, b];
    let lo = 14, hi = words.length - 10, best = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (fits({ ...b, a: [words.slice(0, mid).join(' ')] })) { best = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (!best) return [null, b];
    return [{ ...b, a: [words.slice(0, best).join(' ')] }, { t: 'qa', q: '', a: [words.slice(best).join(' ')] }];
  }
  if (b.t === 'list') return byItems(b.items, (it, off) => ({ ...b, items: it, start: (b.start ?? 1) + off }));
  if (b.t === 'timeline') return byItems(b.items, (it) => ({ ...b, items: it }));
  if (b.t === 'defs') return byItems(b.items, (it) => ({ ...b, items: it }));
  return [null, b];
}

/** First small piece of a block, used to keep headings together with what follows them. */
function leadOf(b: Block): Block {
  if (b.t === 'p') return { ...b, text: b.text.split(' ').slice(0, 18).join(' ') };
  if (b.t === 'list') return { ...b, items: b.items.slice(0, 1) };
  if (b.t === 'timeline' || b.t === 'defs') return { ...b, items: b.items.slice(0, 1) } as Block;
  return b;
}

let paginated: Page[] | null = null;

function paginate(): Page[] {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${DW}px;visibility:hidden;pointer-events:none;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  const measure = (blocks: Block[]) => {
    flushSync(() => root.render(<div className="mg-page measure" style={{ width: DW }}><div className="mg-inner">{blocks.map((b, i) => <BlockView key={i} b={b} />)}</div></div>));
    return (host.querySelector('.mg-inner') as HTMLElement).offsetHeight;
  };

  // flatten the authored content; numbered headings and photo collages start new pages
  const queue: (Block | 'break')[] = [];
  for (const pg of interviewPages) {
    if (pg.kind) continue;
    pg.blocks.forEach((b) => { if (isBreakBefore(b)) queue.push('break'); queue.push(b); if (b.t === 'photos') queue.push('break'); });
  }

  const out: Page[] = [];
  let cur: Block[] = [];
  let section = '';
  let curSection = '';
  const flush = () => { if (cur.length) out.push({ blocks: cur, section: curSection }); cur = []; curSection = section; };
  const fitsWith = (extra: Block[]) => measure([...cur, ...extra]) <= DH;

  while (queue.length) {
    const b = queue.shift()!;
    if (b === 'break') { flush(); continue; }
    if (b.t === 'h') { section = `${b.n ?? ''} ${b.text}`.trim(); if (!cur.length) curSection = section; }
    if (b.t === 'photos') { out.push({ blocks: [b], section: curSection }); continue; }
    if (fitsWith([b])) {
      const next = queue[0];
      if ((b.t === 'h' || b.t === 'sub') && next && next !== 'break' && cur.length && !fitsWith([b, leadOf(next)])) {
        flush(); cur.push(b); continue;           // keep the heading with its text
      }
      cur.push(b); continue;
    }
    const [head, tail] = splitBlock(b, (piece) => fitsWith([piece]));
    if (head) { cur.push(head); flush(); if (tail) queue.unshift(tail); continue; }
    if (cur.length) { flush(); queue.unshift(b); continue; }
    cur.push(b);                                  // larger than an empty page: place it anyway
  }
  flush();
  root.unmount();
  host.remove();

  // spreads need an even page count: cover + content + (blank) + back cover
  // a picture that ended up alone on a page is shown large
  for (const pg of out) {
    const [only] = pg.blocks;
    if (pg.blocks.length === 1 && only.t === 'img' && !only.float) pg.blocks = [{ ...only, h: 440 }];
  }
  if (out.length) out[out.length - 1].end = true;
  const pages: Page[] = [{ kind: 'cover', blocks: [] }, ...out];
  if ((pages.length + 1) % 2) pages.push({ kind: 'blank', blocks: [] });
  pages.push({ kind: 'back', blocks: [] });
  return pages;
}

function usePages(): Page[] | null {
  const [pages, setPages] = useState<Page[] | null>(paginated);
  useEffect(() => {
    if (paginated) return;
    let alive = true;
    const fonts = ['400 13px Lora', 'italic 400 13px Lora', '600 13px Lora', '400 13px Lexend', '600 13px Lexend'];
    const imgs = [...new Set(interviewPages.flatMap((p) => p.blocks.flatMap((b) => (b.t === 'img' ? [b.src] : []))))];
    Promise.all([
      ...fonts.map((f) => document.fonts.load(f).catch(() => null)),
      ...imgs.map((src) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = src; })),
    ]).then(() => document.fonts.ready).then(() => {
      if (!alive) return;
      paginated = paginate();
      setPages(paginated);
    });
    return () => { alive = false; };
  }, []);
  return pages;
}

function PageView({ page, index }: { page: Page; index: number }) {
  if (page.kind === 'blank') return (
    <div className="mg-page blank"><div className="deco q1" /><div className="blank-mark">HONS 102</div></div>
  );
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
      {page.blocks[0]?.t !== 'h' && page.blocks[0]?.t !== 'photos' && (
        <div className="mg-run">{index % 2 ? 'Entrepreneurial Interview Report' : page.section}</div>
      )}
      <div className="mg-inner">
        {page.blocks.map((b, i) => <BlockView key={i} b={b} />)}
        {page.end && <div className="mg-end" aria-hidden="true"><span /><span /><span /></div>}
      </div>
      <div className="mg-folio">{index + 1}</div>
    </div>
  );
}

/** Beyond the Classroom — the interview report as an in-game flipbook. */
export function FlipbookPanel({ onClose, onFinished }: { onClose: () => void; onFinished: () => void }) {
  const pages = usePages();
  return (
    <Window title={levelById('interview').name} tag={`LEVEL ${levelById('interview').num}`} onClose={onClose} className="flip-window"
      footer={pages ? undefined : <span className="flip-counter t-ui">Opening the book…</span>}>
      {pages ? <Book pages={pages} onFinished={onFinished} /> : <div className="flip-stage" />}
    </Window>
  );
}

function Book({ pages, onFinished }: { pages: Page[]; onFinished: () => void }) {
  const N = pages.length;
  const LAST_CONTENT = pages.reduce((last, p, i) => (p.kind ? last : i), 0);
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
  // spread: fit two pages in the stage; single (phones): fit the width and let the stage scroll if needed
  const maxScale = 1.45;
  const pageH = Math.floor(spread
    ? Math.min(size.h, size.w / 2 / RATIO, DH * maxScale)
    : Math.min(size.w / RATIO, DH * maxScale));
  const pageW = Math.floor(pageH * RATIO);
  const scale = pageW / DW;
  const L = N / 2;
  const f = Math.floor((page + 1) / 2); // spread: leaves turned

  const atStart = spread ? f === 0 : page === 0;
  const atEnd = spread ? f === L : page === N - 1;

  useEffect(() => {
    if ((spread && 2 * f >= LAST_CONTENT) || (!spread && page >= LAST_CONTENT)) onFinished();
  }, [page, f, spread, LAST_CONTENT, onFinished]);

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
      stage.current?.scrollTo({ top: 0 });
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

  const leaves = spread
    ? Array.from({ length: L }, (_, i) => ({ front: 2 * i, back: 2 * i + 1, flipped: i < f }))
    : Array.from({ length: N }, (_, i) => ({ front: i, back: -1, flipped: i < page }));
  const count = leaves.length;

  const shift = spread ? (f === 0 ? -pageW / 2 : f === L ? pageW / 2 : 0) : 0;
  const counter = spread
    ? (f === 0 ? `Cover · 1 / ${N}` : f === L ? `Back cover · ${N} / ${N}` : `Pages ${2 * f}–${2 * f + 1} / ${N}`)
    : `Page ${page + 1} / ${N}`;

  const face = (i: number) => (
    <div className="mg-scale" style={{ width: DW, height: DH, transform: `scale(${scale})` }}>
      {i >= 0 ? <PageView page={pages[i]} index={i} /> : <div className="mg-page blank" />}
    </div>
  );

  return (
    <>
      <div
        className={`flip-stage ${spread ? '' : 'single'}`}
        ref={stage}
        onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s = swipe.current; swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x, dy = e.clientY - s.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
        }}
      >
        <div className={`book ${spread ? 'spread' : 'single'}`} style={{ width: spread ? pageW * 2 : pageW, height: pageH, transform: `translateX(${shift}px)` }}>
          {spread && <div className="book-shadow" style={{ left: f === 0 ? pageW : 0, width: f === 0 || f === L ? pageW : pageW * 2 }} />}
          <div className="leaves">
            {leaves.map((lf, i) => {
              const z = i === turning ? count + 10 : lf.flipped ? i + 1 : count - i;
              const hidden = !spread && lf.flipped && i !== turning;
              const visible = spread ? (i === f || i === f - 1) : i === page;
              return (
                <div key={`${spread}-${i}`} className={`leaf ${lf.flipped ? 'flipped' : ''} ${i === turning ? 'turning' : ''}`}
                  style={{ zIndex: z, width: pageW, height: pageH, left: spread ? pageW : 0, visibility: hidden ? 'hidden' : undefined }}
                  aria-hidden={!visible}>
                  <div className="face front">{face(lf.front)}</div>
                  <div className="face back">{face(lf.back)}</div>
                </div>
              );
            })}
          </div>
          {!atEnd && <button className="corner next" onClick={() => turn(1)} aria-label="Next page" />}
          {!atStart && spread && f < L && <button className="corner prev" onClick={() => turn(-1)} aria-label="Previous page" />}
        </div>
      </div>
      <p className="flip-hint t-ui">{spread ? 'Use ◀ ▶, the arrow keys or click a page corner to turn pages.' : 'Swipe or use ◀ ▶ to turn pages.'}</p>
      <div className="flip-controls">
        <button className="pbtn sm" onClick={() => turn(-1)} disabled={atStart}>◀ Prev</button>
        <span className="flip-counter t-ui" aria-live="polite">{counter}</span>
        <button className="pbtn sm gold" onClick={() => turn(1)} disabled={atEnd}>Next ▶</button>
      </div>
    </>
  );
}

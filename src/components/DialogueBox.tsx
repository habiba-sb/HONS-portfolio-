import { useCallback, useEffect, useRef, useState } from 'react';
import type { Line } from '../content/player';
import { sfx } from '../engine/audio';

interface Props { title?: string; speaker: string; lines: Line[]; onDone: () => void }

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** RPG-style dialogue box with a typewriter effect. Space / Enter / click advances. */
export function DialogueBox({ title, speaker, lines, onDone }: Props) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const line = lines[i];
  const text = typeof line === 'string' ? line : line.text;
  const who = typeof line === 'string' ? speaker : line.speaker;
  const typing = shown < text.length;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (reduced()) { setShown(text.length); return; }
    setShown(0);
    let n = 0;
    const id = window.setInterval(() => {
      n += 2;
      setShown(Math.min(n, text.length));
      if (n % 6 === 0) sfx.type();
      if (n >= text.length) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, [text]);

  const advance = useCallback(() => {
    if (typing) { setShown(text.length); return; }
    sfx.blip();
    if (i < lines.length - 1) setI(i + 1); else doneRef.current();
  }, [typing, text, i, lines.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance(); }
      if (e.key === 'Escape') { e.preventDefault(); doneRef.current(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance]);

  return (
    <div className="dialogue-wrap" onClick={advance}>
      <div className="dialogue win" role="dialog" aria-live="polite" aria-label={title ?? who}>
        <div className="dialogue-name">{who}{title && <span> · {title}</span>}</div>
        <p className="dialogue-text">
          <span>{text.slice(0, shown)}</span>
          <span className="ghost" aria-hidden="true">{text.slice(shown)}</span>
        </p>
        <div className="dialogue-foot">
          <span className="t-ui">{i + 1} / {lines.length}</span>
          <button className="pbtn sm" onClick={(e) => { e.stopPropagation(); advance(); }}>
            {typing ? 'Skip ▸▸' : i < lines.length - 1 ? 'Next ▼' : 'OK ▶'}
          </button>
        </div>
      </div>
    </div>
  );
}

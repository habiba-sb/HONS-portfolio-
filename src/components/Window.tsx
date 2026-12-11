import { useEffect, useRef, type ReactNode } from 'react';
import { sfx } from '../engine/audio';
import './components.css';

interface Props {
  title: string;
  tag?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  gold?: boolean;
  className?: string;
  bodyRef?: React.Ref<HTMLDivElement>;
  /** when false, Escape is left to the child (e.g. a lightbox) */
  escCloses?: () => boolean;
}

/** Pixel-framed modal window used for every portfolio section. */
export function Window({ title, tag, onClose, children, footer, wide, gold, className = '', bodyRef, escCloses }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (!escCloses || escCloses())) { e.preventDefault(); sfx.close(); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, escCloses]);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title} onPointerDown={(e) => { if (e.target === e.currentTarget) { sfx.close(); onClose(); } }}>
      <section className={`panel win ${gold ? 'gold' : ''} ${wide ? 'wide' : ''} ${className}`}>
        <header className="panel-head">
          {tag && <span className="tag">{tag}</span>}
          <h2>{title}</h2>
          <button ref={closeRef} className="pbtn icon" onClick={() => { sfx.close(); onClose(); }} aria-label="Close">X</button>
        </header>
        <div className="panel-body" ref={bodyRef}>{children}</div>
        {footer && <footer className="panel-foot">{footer}</footer>}
      </section>
    </div>
  );
}

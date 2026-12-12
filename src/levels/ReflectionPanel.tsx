import { useState } from 'react';
import { classReflections, classStyles } from '../content/content';
import { photosFor, placeholderCount, textOnlyClasses, type Photo } from '../content/gallery';
import { classIcons, crystals, star } from '../engine/sprites';
import { sfx } from '../engine/audio';
import { SpriteImg } from '../components/SpriteImg';
import { Window } from '../components/Window';
import { MediaScene } from './MediaScene';
import './levels.css';

interface Props { index: number; onClose: () => void; onNavigate: (i: number) => void }

/** Five Worlds, Five Perspectives — one class reflection with its photo gallery. */
export function ReflectionPanel({ index, onClose, onNavigate }: Props) {
  const sec = classReflections.sections[index];
  const st = classStyles[index];
  const photos = photosFor(index + 1);
  const textOnly = textOnlyClasses.includes(index + 1);
  const [open, setOpen] = useState<Photo | null>(null);
  const go = (i: number) => { sfx.page(); setOpen(null); onNavigate(i); };
  const n = classReflections.sections.length;
  return (
    <Window
      title={sec.title}
      tag={`CLASS ${index + 1} / ${n}`}
      onClose={onClose}
      escCloses={() => { if (open) { setOpen(null); return false; } return true; }}
      className="reflection-window"
      footer={
        <>
          <button className="pbtn sm" disabled={index === 0} onClick={() => go(index - 1)}>◀ Previous class</button>
          <div className="refl-dots" aria-hidden="true">{classReflections.sections.map((_, i) => <span key={i} className={i === index ? 'on' : ''} />)}</div>
          <button className="pbtn sm" disabled={index === n - 1} onClick={() => go(index + 1)}>Next class ▶</button>
        </>
      }
    >
      <article className="reflection" style={{ '--accent': st.color, '--glow': st.glow } as React.CSSProperties} key={index}>
        <div className="refl-hero">
          <div className="refl-icon"><SpriteImg def={classIcons[st.icon]} scale={5} /></div>
          <div>
            <div className="tag">MEMORY CRYSTAL {index + 1}</div>
            <div className="refl-sub">{st.tag}</div>
          </div>
        </div>
        <div className={textOnly ? 'refl-body with-scene' : 'refl-body'}>
          <div className="read refl-text">
            {sec.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {textOnly && <MediaScene />}
        </div>
        {textOnly ? (
          <div className="refl-end" aria-hidden="true">
            <SpriteImg def={crystals[0]} scale={3} />
            <span className="refl-end-line" />
            <SpriteImg def={star} scale={3} className="refl-end-star" />
            <span className="tag">MEMORY CRYSTAL {index + 1} · LOGGED</span>
            <SpriteImg def={star} scale={3} className="refl-end-star" />
            <span className="refl-end-line" />
            <SpriteImg def={crystals[1]} scale={3} />
          </div>
        ) : (
          <section className="gallery" aria-label={`${sec.title} photos`}>
            <h3 className="gallery-title">Snapshots</h3>
            <div className="gallery-grid">
              {photos.length > 0
                ? photos.map((ph) => (
                  <figure key={ph.src} className="photo">
                    <button onClick={() => setOpen(ph)} aria-label={`Open photo${ph.caption ? `: ${ph.caption}` : ''}`}><img src={ph.src} alt={ph.alt} loading="lazy" /></button>
                    {ph.caption && <figcaption>{ph.caption}</figcaption>}
                  </figure>
                ))
                : Array.from({ length: placeholderCount }, (_, i) => (
                  <figure key={i} className="photo placeholder" aria-label="Photo placeholder">
                    <div className="ph-frame"><span className="ph-sun" /><span className="ph-hill a" /><span className="ph-hill b" /></div>
                    <figcaption>Photo slot {i + 1}</figcaption>
                  </figure>
                ))}
            </div>
          </section>
        )}
      </article>
      {open && (
        <div className="lightbox" onClick={() => setOpen(null)} role="dialog" aria-label="Photo">
          <figure className="win"><img src={open.src} alt={open.alt} />{open.caption && <figcaption>{open.caption}</figcaption>}</figure>
          <button className="pbtn icon lb-close" aria-label="Close photo">X</button>
        </div>
      )}
    </Window>
  );
}

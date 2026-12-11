import { useState } from 'react';
import { levels, type LevelId } from '../content/levels';
import { sfx } from '../engine/audio';
import { isComplete, isUnlocked, progressStore, readCount, useProgress } from '../engine/progress';
import { Window } from './Window';

interface Props { onClose: () => void; onWarp: (id: LevelId | 'hub') => void; onTitle: () => void; current: string }

/** Progress tracker + quick travel. Also lets visitors unlock every level (Explorer mode). */
export function StarMap({ onClose, onWarp, onTitle, current }: Props) {
  const p = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <Window title="Star Map" tag="PROGRESS" onClose={onClose} footer={
      <>
        <button className="pbtn sm" onClick={onTitle}>Title screen</button>
        {confirmReset
          ? <span className="row-gap"><span className="t-ui">Erase all progress?</span><button className="pbtn sm" onClick={() => { progressStore.reset(); setConfirmReset(false); sfx.close(); }}>Yes, reset</button><button className="pbtn sm" onClick={() => setConfirmReset(false)}>Cancel</button></span>
          : <button className="pbtn sm" onClick={() => setConfirmReset(true)}>Reset progress</button>}
      </>
    }>
      <ol className="starmap">
        {levels.map((l) => {
          const open = isUnlocked(p, l.id), done = isComplete(p, l.id);
          const n = readCount(p, l.id);
          return (
            <li key={l.id} className={`sm-row ${done ? 'done' : open ? 'open' : 'locked'}`} style={{ '--c1': l.planet[0], '--c2': l.planet[1], '--c3': l.planet[2] } as React.CSSProperties}>
              <span className="sm-planet" aria-hidden="true" />
              <div className="sm-text">
                <div className="tag">LEVEL {l.num} {done ? '★ COMPLETE' : open ? '' : '· LOCKED'}</div>
                <div className="sm-name">{l.name}</div>
                <div className="sm-desc">{l.description}</div>
                <div className="sm-bar" aria-label={`${n} of ${l.items.length} discovered`}><span style={{ width: `${(n / l.items.length) * 100}%` }} /></div>
              </div>
              <button className="pbtn sm" disabled={!open || current === l.id} onClick={() => onWarp(l.id)}>
                {current === l.id ? 'You are here' : open ? 'Warp ▶' : 'Locked'}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="sm-extra">
        <button className="pbtn sm" disabled={current === 'hub'} onClick={() => onWarp('hub')}>Warp to Star Hub</button>
        <label className="explorer">
          <input type="checkbox" checked={p.explorer} onChange={(e) => { progressStore.update({ explorer: e.target.checked }); sfx.select(); }} />
          <span><b>Explorer mode</b>: unlock every level now (for visitors short on time)</span>
        </label>
      </div>
    </Window>
  );
}

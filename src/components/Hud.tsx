import { useEffect, useState } from 'react';
import { levels } from '../content/levels';
import { site } from '../content/site';
import { audioState, onAudioChange, setMusic, setSfx, sfx } from '../engine/audio';
import { isComplete, isUnlocked, useProgress } from '../engine/progress';
import type { RoomId } from '../game/rooms';

export function useAudioState() {
  const [s, set] = useState({ ...audioState });
  useEffect(() => { const off = onAudioChange(() => set({ ...audioState })); return () => { off(); }; }, []);
  return s;
}

export function SoundButtons() {
  const a = useAudioState();
  return (
    <>
      <button className={`pbtn icon ${a.sfx ? '' : 'off'}`} onClick={() => setSfx(!a.sfx)} aria-pressed={a.sfx} aria-label={a.sfx ? 'Mute sound effects' : 'Unmute sound effects'} title="Sound effects">
        <span className={a.sfx ? '' : 'strike'}>SFX</span>
      </button>
      <button className={`pbtn icon ${a.music ? '' : 'off'}`} onClick={() => setMusic(!a.music)} aria-pressed={a.music} aria-label={a.music ? 'Turn music off' : 'Turn music on'} title="Music">
        <span className={a.music ? '' : 'strike'}>♪</span>
      </button>
    </>
  );
}

interface Props { room: RoomId; roomTitle: string; onMap: () => void; onHelp: () => void; onHub: () => void }

export function Hud({ room, roomTitle, onMap, onHelp, onHub }: Props) {
  const p = useProgress();
  const done = levels.filter((l) => isComplete(p, l.id)).length;
  return (
    <div className="hud">
      <div className="hud-left win">
        <div className="hud-game">{site.title} · {site.term}</div>
        <div className="hud-room">{roomTitle}</div>
      </div>
      <button className="hud-progress win" onClick={() => { sfx.select(); onMap(); }} aria-label={`Star map: ${done} of 6 levels complete`} title="Star map (M)">
        <span className="hud-pips">
          {levels.map((l) => (
            <span key={l.id} className={`pip ${isComplete(p, l.id) ? 'done' : isUnlocked(p, l.id) ? 'open' : 'locked'} ${room === l.id ? 'here' : ''}`}>{l.num}</span>
          ))}
        </span>
        <span className="hud-count">{done}/6 MAP</span>
      </button>
      <div className="hud-right">
        {room !== 'hub' && <button className="pbtn gold" onClick={onHub} title="Return to the hub">◀ Hub</button>}
        <button className="pbtn icon" onClick={onHelp} aria-label="Controls help" title="Help (H)">?</button>
        <SoundButtons />
      </div>
    </div>
  );
}

import { Window } from './Window';

export function Tutorial({ onClose, touch }: { onClose: () => void; touch: boolean }) {
  const rows: [string, string][] = touch
    ? [['D-pad (bottom left)', 'Walk around'], ['Tap the ground', 'Walk to that spot'], ['Tap an object', 'Walk to it and open it'], ['A button', 'Interact / enter'], ['MAP button (top)', 'See your progress and warp to levels']]
    : [['Arrow keys / WASD', 'Walk around'], ['Space / Enter', 'Interact / enter / next'], ['Click an object', 'Walk to it and open it'], ['M', 'Star map: progress & warp'], ['Esc', 'Close a window'], ['H', 'Show this help']];
  return (
    <Window title="How to Play" tag="TUTORIAL" onClose={onClose} gold footer={<><span /><button className="pbtn gold" onClick={onClose}>Got it! ▶</button></>}>
      <div className="tutorial">
        <p className="read">Explore the universe and visit the six planets. Each one holds a part of my HONS 102 portfolio. Finishing a level unlocks the next one, and your progress is saved in this browser.</p>
        <dl className="controls">
          {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        </dl>
        <ul className="legend t-ui">
          <li><b className="mk-new">!</b> Something new to discover</li>
          <li><b className="mk-done">★</b> Already explored</li>
          <li><b className="mk-lock">▣</b> Locked: finish the previous level first</li>
        </ul>
      </div>
    </Window>
  );
}

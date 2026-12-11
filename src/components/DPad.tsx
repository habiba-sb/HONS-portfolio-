import { useRef } from 'react';
import type { Input } from '../engine/input';

/** On-screen controls for touch devices: a D-pad (drag across it) and an action button. */
export function DPad({ input, onAction }: { input: Input; onAction: () => void }) {
  const pad = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);
  const update = (e: React.PointerEvent) => {
    const r = pad.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const dead = r.width * 0.12;
    input.pad = { x: Math.abs(dx) > dead ? Math.sign(dx) : 0, y: Math.abs(dy) > dead ? Math.sign(dy) : 0 };
    if (Math.abs(dx) > Math.abs(dy) * 2.2) input.pad.y = 0;
    if (Math.abs(dy) > Math.abs(dx) * 2.2) input.pad.x = 0;
  };
  const end = () => { active.current = null; input.pad = { x: 0, y: 0 }; };
  return (
    <div className="touch-controls" aria-hidden="true">
      <div
        ref={pad}
        className="dpad"
        onPointerDown={(e) => { active.current = e.pointerId; pad.current!.setPointerCapture(e.pointerId); update(e); }}
        onPointerMove={(e) => { if (active.current === e.pointerId) update(e); }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <span className="up" /><span className="down" /><span className="left" /><span className="right" /><span className="mid" />
      </div>
      <button className="abtn" onPointerDown={(e) => { e.preventDefault(); onAction(); }}>A</button>
    </div>
  );
}

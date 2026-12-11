import { useCallback, useEffect, useRef } from 'react';
import { site } from '../content/site';
import { sfx } from '../engine/audio';
import { drawNebula, drawPlanet, drawSpaceBg, drawSprite, drawStars, glow } from '../engine/draw';
import { C } from '../engine/palette';
import { ship } from '../engine/sprites';
import { PixelCanvas, type DrawFn } from '../components/PixelCanvas';

/** Final screen: the ship travels across the galaxy while the closing message appears. */
export function MissionComplete({ onReturn, onTitle }: { onReturn: () => void; onTitle: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { sfx.complete(); const t = window.setTimeout(() => btn.current?.focus(), 3800); return () => clearTimeout(t); }, []);
  const trail = useRef<{ x: number; y: number; life: number; c: string }[]>([]);
  const draw: DrawFn = useCallback((ctx, w, h, t, dt) => {
    drawSpaceBg(ctx, w, h);
    drawNebula(ctx, t * 14, t * 3, w, h, 1);
    drawStars(ctx, t * 40, t * 4, w, h, t, 2);
    drawPlanet(ctx, w * 0.82 - t * 2, h * 0.75, 26, [C.gold, C.pink, C.magenta], { ring: C.lav, seed: 3 });
    drawPlanet(ctx, w * 0.12 - t * 1, h * 0.22, 10, [C.lav, C.cyan, C.ultra], { seed: 5 });
    // ship flies a gentle wave from left to right, looping
    const period = 9;
    const k = (t % period) / period;
    const x = -40 + k * (w + 80);
    const y = h * 0.62 + Math.sin(t * 1.4) * h * 0.05;
    if (Math.random() < 0.9) trail.current.push({ x: x + 2, y: y + 7 + (Math.random() - 0.5) * 4, life: 1, c: [C.gold, C.pink, C.orchid, C.cyan][Math.floor(Math.random() * 4)] });
    trail.current = trail.current.filter((p) => (p.life -= dt * 0.9) > 0);
    for (const p of trail.current) { p.x -= dt * 20; ctx.globalAlpha = p.life; ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    ctx.globalAlpha = 1;
    glow(ctx, x + 16, y + 7, 18, C.gold, 0.12);
    drawSprite(ctx, ship, x, y);
  }, []);
  return (
    <div className="ending">
      <PixelCanvas draw={draw} target={190} />
      <div className="ending-text">
        <h1 className="ending-title">{site.ending[0]}</h1>
        <div className="ending-course">{site.ending[1]}</div>
        <p className="ending-quote">“{site.ending[2]}”</p>
        <div className="ending-actions">
          <button ref={btn} className="press-start" onClick={() => { sfx.select(); onReturn(); }}><span className="tri">▶</span> Return to the Universe</button>
          <button className="pbtn sm" onClick={onTitle}>Title screen</button>
        </div>
      </div>
    </div>
  );
}

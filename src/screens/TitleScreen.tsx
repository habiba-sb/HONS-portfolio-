import { useCallback, useEffect, useRef, useState } from 'react';
import { site } from '../content/site';
import { sfx, unlockAudio } from '../engine/audio';
import { drawNebula, drawPlanet, drawSpaceBg, drawSprite, drawStars, glow, pixelEllipse } from '../engine/draw';
import { C } from '../engine/palette';
import { avatar, ship } from '../engine/sprites';
import { PixelCanvas, type DrawFn } from '../components/PixelCanvas';
import { SoundButtons } from '../components/Hud';

interface Props { canContinue: boolean; onStart: (mode: 'new' | 'continue') => void }

const MOON: [string, string, string] = ['#C8D4F6', '#8E97CF', '#4B4A8C'];

export function TitleScreen({ canContinue, onStart }: Props) {
  const [launching, setLaunching] = useState(false);
  const launchT = useRef(-1);
  const mode = useRef<'new' | 'continue'>('new');
  const shooting = useRef({ x: 0, y: 0, life: 0 });

  const begin = useCallback((m: 'new' | 'continue') => {
    if (launchT.current >= 0) return;
    unlockAudio();
    sfx.start();
    mode.current = m;
    launchT.current = 0;
    setLaunching(true);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => onStart(m), reduce ? 200 : 1500);
  }, [onStart]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); begin(canContinue ? 'continue' : 'new'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [begin, canContinue]);

  const draw: DrawFn = useCallback((ctx, w, h, t, dt) => {
    drawSpaceBg(ctx, w, h);
    drawNebula(ctx, t * 3, t * 1.2, w, h, 1);
    drawStars(ctx, t * 2, 0, w, h, t);
    // shooting star
    const s = shooting.current;
    if (s.life <= 0 && Math.random() < dt * 0.25) { s.x = Math.random() * w * 0.7 + w * 0.2; s.y = Math.random() * h * 0.3; s.life = 0.8; }
    if (s.life > 0) {
      s.life -= dt; s.x -= dt * 120; s.y += dt * 50;
      for (let i = 0; i < 10; i++) { ctx.globalAlpha = (1 - i / 10) * Math.min(1, s.life * 2); ctx.fillStyle = i < 2 ? C.white : C.lav; ctx.fillRect(Math.round(s.x + i * 2), Math.round(s.y - i * 0.8), 1, 1); }
      ctx.globalAlpha = 1;
    }
    // distant planets
    drawPlanet(ctx, w * 0.14, h * 0.2 + Math.sin(t * 0.4) * 2, 16, [C.pink, C.magenta, C.purple], { ring: C.lav, seed: 4 });
    drawPlanet(ctx, w * 0.86, h * 0.16 + Math.sin(t * 0.5 + 1) * 1.5, 7, [C.lav, C.cyan, C.ultra], { seed: 9 });
    glow(ctx, w * 0.86, h * 0.16, 12, C.cyan, 0.08);
    // the moon horizon
    const R = Math.round(Math.max(w * 1.1, 220));
    const cx = Math.round(w * 0.5), cy = Math.round(h * 0.84 + R);
    glow(ctx, cx, cy, R + 10, C.orchid, 0.07);
    drawPlanet(ctx, cx, cy, R, MOON, { craters: true, seed: 77 });
    const ground = (x: number) => Math.round(cy - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)));

    const lt = launchT.current;
    if (lt >= 0) launchT.current += dt;
    // ship
    const sx = Math.round(w * 0.5 + 6), gy = ground(sx + 16);
    let shipY = gy - 15, shipX = sx;
    if (lt > 0.55) { const k = lt - 0.55; shipY -= k * k * 160; shipX += k * k * 60; }
    pixelEllipse(ctx, sx + 16, gy, 18, 3, 'rgba(8,10,22,0.45)', true);
    if (lt > 0.4) {
      const f = Math.floor(t * 20) % 2;
      ctx.fillStyle = C.gold; ctx.fillRect(shipX + 8, shipY + 14, 4, 4 + f * 3);
      ctx.fillStyle = C.pink; ctx.fillRect(shipX + 9, shipY + 17, 2, 4 + f * 3);
      glow(ctx, shipX + 10, shipY + 16, 10, C.gold, 0.25);
    }
    // ship's landing legs
    if (lt < 0.55) { ctx.fillStyle = '#4B4A8C'; ctx.fillRect(sx + 9, gy - 3, 2, 3); ctx.fillRect(sx + 22, gy - 3, 2, 3); }
    drawSprite(ctx, ship, shipX, shipY);
    // avatar: idle next to the ship, walks in on launch
    const ax0 = Math.round(w * 0.5 - 22);
    let ax = ax0, frame = 0, alpha = 1;
    if (lt >= 0) { ax = ax0 + Math.min(lt, 0.45) * 50; frame = Math.floor(lt * 8) % 4; alpha = Math.max(0, 1 - Math.max(0, lt - 0.35) * 6); }
    if (alpha > 0) {
      const ay = ground(ax + 9);
      pixelEllipse(ctx, ax + 9, ay, 6, 2, 'rgba(8,10,22,0.5)', true);
      ctx.globalAlpha = alpha;
      const idleBob = lt < 0 && Math.floor(t * 1.5) % 2 ? 1 : 0;
      drawSprite(ctx, lt >= 0 ? avatar.side[frame] : avatar.down[0], ax, ay - 22 + idleBob);
      ctx.globalAlpha = 1;
    }
  }, []);

  return (
    <div className={`title-screen ${launching ? 'launching' : ''}`}>
      <PixelCanvas draw={draw} target={180} />
      <div className="title-top"><SoundButtons /></div>
      <div className="title-block">
        <h1 className="title-logo"><span>{site.title}</span></h1>
        <div className="title-term">{site.term}</div>
        <p className="title-tag">“{site.tagline}”</p>
        <div className="title-actions">
          <button className="press-start" autoFocus onClick={() => begin(canContinue ? 'continue' : 'new')}>
            <span className="tri">▶</span> PRESS START
          </button>
          {canContinue && <button className="pbtn sm" onClick={() => begin('new')}>Replay the intro</button>}
        </div>
      </div>
      <footer className="title-foot">{site.footer}</footer>
    </div>
  );
}

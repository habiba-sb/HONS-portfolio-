import { PixelCanvas, type DrawFn } from '../components/PixelCanvas';
import { drawStars, drawSprite, glow, spriteImage } from '../engine/draw';
import { avatar, crystals, star } from '../engine/sprites';
import { C } from '../engine/palette';

// Decorative pixel scene used beside a text-only class reflection (Media Literacy):
// the player stands in front of a giant phone screen that shows a sparkly, "filtered"
// version of the same avatar, while hearts and feed cards drift upward.

const HEART = ['.m.m.', 'mmmmm', 'mmmmm', '.mmm.', '..m..'];
function heart(ctx: CanvasRenderingContext2D, x: number, y: number, col: string) {
  ctx.fillStyle = col;
  HEART.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'm') ctx.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); });
}

const draw: DrawFn = (ctx, w, h, t) => {
  ctx.fillStyle = C.mirage; ctx.fillRect(0, 0, w, h);
  drawStars(ctx, t * 4, 0, w, h, t);

  // phone frame
  const pw = Math.min(w - 16, Math.round(h * 0.42)), ph = Math.round(pw * 1.7);
  const px = Math.round((w - pw) / 2), py = Math.max(6, Math.round(h * 0.06));
  glow(ctx, px + pw / 2, py + ph / 2, pw, C.magenta, 0.12, 1.4);
  ctx.fillStyle = C.void; ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
  ctx.fillStyle = '#2A3570'; ctx.fillRect(px - 1, py - 1, pw + 2, ph + 2);
  ctx.fillStyle = C.void; ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
  const sx = px + 3, sy = py + 6, sw = pw - 6, sh = ph - 12;
  ctx.fillStyle = C.deep; ctx.fillRect(sx, sy, sw, sh);
  ctx.fillStyle = '#2A3570'; ctx.fillRect(px + pw / 2 - 3, py + 2, 6, 1);            // speaker
  ctx.fillStyle = C.lav; ctx.fillRect(px + pw / 2 - 2, py + ph - 4, 4, 1);           // home bar

  // scrolling feed cards (clipped to the screen)
  ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
  const cardH = 14, gap = 5, period = cardH + gap, off = (t * 6) % period;
  const cols = [C.pink, C.cyan, C.gold, C.orchid];
  for (let k = -1; k * period < sh + period; k++) {
    const cy = sy + sh - (k * period + off);
    const idx = ((k + Math.floor((t * 6) / period)) % 4 + 4) % 4;
    ctx.fillStyle = '#1B2350'; ctx.fillRect(sx + 2, cy, sw - 4, cardH);
    ctx.fillStyle = cols[idx]; ctx.fillRect(sx + 4, cy + 2, 4, 4);
    ctx.fillStyle = C.lav; ctx.globalAlpha = 0.6; ctx.fillRect(sx + 10, cy + 3, sw - 16, 1); ctx.fillRect(sx + 10, cy + 6, Math.round((sw - 16) * 0.6), 1);
    ctx.globalAlpha = 1; ctx.fillStyle = C.magenta; ctx.fillRect(sx + 4, cy + 10, 2, 2);
  }
  // the "presented self": the avatar on screen, framed and sparkling
  const av = avatar.down[0];
  const ai = spriteImage(av);
  const ax = Math.round(sx + sw / 2 - ai.width / 2), ay = Math.round(sy + sh * 0.3);
  ctx.fillStyle = C.void; ctx.globalAlpha = 0.55; ctx.fillRect(ax - 4, ay - 4, ai.width + 8, ai.height + 8); ctx.globalAlpha = 1;
  ctx.fillStyle = C.pink; ctx.fillRect(ax - 4, ay - 4, ai.width + 8, 1); ctx.fillRect(ax - 4, ay + ai.height + 3, ai.width + 8, 1);
  ctx.fillRect(ax - 4, ay - 4, 1, ai.height + 8); ctx.fillRect(ax + ai.width + 3, ay - 4, 1, ai.height + 8);
  drawSprite(ctx, av, ax, ay + Math.round(Math.sin(t * 2) * 1));
  ctx.fillStyle = C.magenta; ctx.globalAlpha = 0.18;
  for (let y = ay - 3; y < ay + ai.height + 3; y += 2) ctx.fillRect(ax - 3, y, ai.width + 6, 1);         // filter scanlines
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {                                                                            // sparkles
    const a = t * 1.3 + i * 1.57, on = Math.sin(t * 3 + i * 2) > 0.2;
    if (!on) continue;
    const kx = Math.round(ax + ai.width / 2 + Math.cos(a) * (ai.width / 2 + 6)), ky = Math.round(ay + ai.height / 2 + Math.sin(a) * (ai.height / 2 + 4));
    ctx.fillStyle = i % 2 ? C.gold : C.white; ctx.fillRect(kx, ky - 1, 1, 3); ctx.fillRect(kx - 1, ky, 3, 1);
  }
  ctx.restore();

  // hearts drifting up out of the screen
  for (let i = 0; i < 5; i++) {
    const life = ((t * 0.35 + i / 5) % 1);
    const hx = px + pw - 4 + Math.sin(t * 1.5 + i * 2) * 4 + (i % 2) * 6;
    const hy = py + ph * 0.55 - life * ph * 0.55;
    ctx.globalAlpha = Math.min(1, (1 - life) * 1.6);
    heart(ctx, hx, hy, i % 2 ? C.pink : C.magenta);
  }
  ctx.globalAlpha = 1;

  // floor, crystals and the real player looking up at the screen
  const fy = py + ph + Math.max(8, Math.round((h - py - ph) * 0.45));
  ctx.fillStyle = '#1E2858'; ctx.fillRect(0, fy, w, h - fy);
  ctx.fillStyle = '#2A3570'; ctx.fillRect(0, fy, w, 1);
  for (let x = (Math.floor(t * 3) % 8) - 8; x < w; x += 8) { ctx.fillStyle = '#2A3570'; ctx.fillRect(x, fy + 4, 4, 1); }
  drawSprite(ctx, crystals[0], 4, fy - 5);
  drawSprite(ctx, crystals[1], w - 14, fy - 5);
  const me = spriteImage(avatar.up[0]);
  glow(ctx, w / 2, fy + 1, 10, C.cyan, 0.2, 0.35);
  drawSprite(ctx, avatar.up[0], Math.round(w / 2 - me.width / 2), fy - me.height + 2);
  if (Math.sin(t * 2.2) > 0) drawSprite(ctx, star, Math.round(w / 2 + 10), fy - me.height - 6);
};

export function MediaScene() {
  return (
    <aside className="refl-scene" aria-hidden="true">
      <PixelCanvas draw={draw} target={110} className="refl-scene-cv" />
    </aside>
  );
}

// Low-level pixel drawing helpers shared by the title screen, world and final scenes.
import { C } from './palette';
import type { SpriteDef } from './sprites';

const spriteCache = new Map<SpriteDef, { img: HTMLCanvasElement; flip: HTMLCanvasElement }>();

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/** Rasterises a sprite (with an optional 1px outline) and caches the result. */
export function spriteImage(def: SpriteDef, flip = false): HTMLCanvasElement {
  let e = spriteCache.get(def);
  if (!e) {
    const w = Math.max(...def.rows.map((r) => r.length));
    const h = def.rows.length;
    const o = def.outline ? 1 : 0;
    const img = canvas(w + o * 2, h + o * 2);
    const ctx = img.getContext('2d')!;
    const solid = (x: number, y: number) => y >= 0 && y < h && x >= 0 && x < w && (def.rows[y][x] ?? '.') !== '.';
    if (def.outline) {
      ctx.fillStyle = def.outline;
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
        if (solid(x, y)) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) ctx.fillRect(x + o, y + o, 1, 1);
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = def.rows[y][x] ?? '.';
      if (ch === '.') continue;
      ctx.fillStyle = def.key[ch] ?? '#ff00ff';
      ctx.fillRect(x + o, y + o, 1, 1);
    }
    const fl = canvas(img.width, img.height);
    const fctx = fl.getContext('2d')!;
    fctx.scale(-1, 1);
    fctx.drawImage(img, -img.width, 0);
    e = { img, flip: fl };
    spriteCache.set(def, e);
  }
  return flip ? e.flip : e.img;
}

export function drawSprite(ctx: CanvasRenderingContext2D, def: SpriteDef, x: number, y: number, flip = false, scale = 1) {
  const img = spriteImage(def, flip);
  ctx.drawImage(img, Math.round(x), Math.round(y), img.width * scale, img.height * scale);
}

// ---------- Deterministic random ----------
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---------- Starfield (3 parallax layers, tiled) ----------
interface Star { x: number; y: number; c: string; big: boolean; ph: number; sp: number }
const TILE = 256;
const layers: { par: number; stars: Star[] }[] = [];
function buildStars() {
  if (layers.length) return;
  const r = rng(7);
  const cols = [C.white, C.lav, C.cyan, C.pink, C.gold, C.orchid];
  for (const [par, n] of [[0.06, 90], [0.18, 45], [0.4, 18]] as const) {
    const stars: Star[] = [];
    for (let i = 0; i < n; i++) stars.push({ x: r() * TILE, y: r() * TILE, c: cols[Math.floor(r() * (par > 0.3 ? cols.length : 3))], big: par > 0.1 && r() > 0.55, ph: r() * 6.28, sp: 0.6 + r() * 2.2 });
    layers.push({ par, stars });
  }
}

export function drawStars(ctx: CanvasRenderingContext2D, camX: number, camY: number, vw: number, vh: number, t: number, speed = 1) {
  buildStars();
  for (const L of layers) {
    const ox = -((camX * L.par) % TILE + TILE) % TILE;
    const oy = -((camY * L.par) % TILE + TILE) % TILE;
    for (let tx = ox - TILE; tx < vw; tx += TILE) for (let ty = oy - TILE; ty < vh; ty += TILE) {
      for (const s of L.stars) {
        const x = Math.floor(tx + s.x), y = Math.floor(ty + s.y);
        if (x < -2 || y < -2 || x > vw + 2 || y > vh + 2) continue;
        const tw = 0.5 + 0.5 * Math.sin(t * s.sp * speed + s.ph);
        ctx.globalAlpha = 0.35 + tw * 0.65;
        ctx.fillStyle = s.c;
        ctx.fillRect(x, y, 1, 1);
        if (s.big && tw > 0.75) {
          ctx.globalAlpha = (tw - 0.75) * 3;
          ctx.fillRect(x - 1, y, 3, 1);
          ctx.fillRect(x, y - 1, 1, 3);
        }
      }
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- Nebula (pre-rendered, dithered, tileable) ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let nebula: HTMLCanvasElement | null = null;
const NEB = 384;
export function nebulaImage() {
  if (nebula) return nebula;
  nebula = canvas(NEB, NEB);
  const ctx = nebula.getContext('2d')!;
  const img = ctx.createImageData(NEB, NEB);
  const r = rng(42);
  const blobs = Array.from({ length: 14 }, () => ({ x: r() * NEB, y: r() * NEB, rad: 40 + r() * 110, k: Math.floor(r() * 4) }));
  const cols = [[0x70, 0x46, 0xa7], [0xc0, 0x51, 0xa5], [0x21, 0x40, 0xab], [0xd5, 0x8b, 0xe8]];
  for (let y = 0; y < NEB; y++) for (let x = 0; x < NEB; x++) {
    const acc = [0, 0, 0, 0];
    for (const b of blobs) {
      let dx = Math.abs(x - b.x); dx = Math.min(dx, NEB - dx);
      let dy = Math.abs(y - b.y); dy = Math.min(dy, NEB - dy);
      const d = Math.sqrt(dx * dx + dy * dy) / b.rad;
      if (d < 1) acc[b.k] += (1 - d) * (1 - d);
    }
    let best = 0;
    for (let k = 1; k < 4; k++) if (acc[k] > acc[best]) best = k;
    const dens = Math.min(1, acc[0] + acc[1] + acc[2] + acc[3]);
    const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
    const level = dens > threshold * 0.9 ? (dens > 0.55 + threshold * 0.4 ? 2 : 1) : 0;
    if (!level) continue;
    const i = (y * NEB + x) * 4;
    const c = cols[best];
    img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2];
    img.data[i + 3] = level === 2 ? 70 : 34;
  }
  ctx.putImageData(img, 0, 0);
  return nebula;
}

export function drawNebula(ctx: CanvasRenderingContext2D, camX: number, camY: number, vw: number, vh: number, par = 0.03) {
  const img = nebulaImage();
  const ox = -((camX * par) % NEB + NEB) % NEB;
  const oy = -((camY * par) % NEB + NEB) % NEB;
  for (let x = ox - NEB; x < vw; x += NEB) for (let y = oy - NEB; y < vh; y += NEB) ctx.drawImage(img, Math.floor(x), Math.floor(y));
}

/** Fills the background with a vertical banded gradient (no smooth gradients: keeps the pixel look). */
export function drawSpaceBg(ctx: CanvasRenderingContext2D, vw: number, vh: number) {
  const bands = [C.void, '#0A0F22', C.mirage, '#0E1A38', C.navy];
  const bh = Math.ceil(vh / bands.length);
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * bh, vw, bh + 1); });
}

// ---------- Planets ----------
const planetCache = new Map<string, HTMLCanvasElement>();
/** A dithered, lit pixel planet. Returns a canvas of size (2r+1 [+ ring]) square. */
export function planetImage(r: number, cols: readonly [string, string, string], opts: { ring?: string; craters?: boolean; seed?: number } = {}) {
  const key = `${r}|${cols.join()}|${opts.ring ?? ''}|${opts.craters ? 1 : 0}|${opts.seed ?? 0}`;
  const hit = planetCache.get(key);
  if (hit) return hit;
  const pad = opts.ring ? Math.ceil(r * 0.7) : 1;
  const size = r * 2 + 1 + pad * 2;
  const cv = canvas(size, size);
  const ctx = cv.getContext('2d')!;
  const cx = size / 2, cy = size / 2;
  const rand = rng(opts.seed ?? r * 31);
  const craters = opts.craters ? Array.from({ length: Math.max(3, Math.floor(r / 3)) }, () => ({ x: (rand() - 0.5) * r * 1.4, y: (rand() - 0.5) * r * 1.4, r: 1 + rand() * r * 0.18 })) : [];
  const ring = (front: boolean) => {
    if (!opts.ring) return;
    ctx.fillStyle = opts.ring;
    for (let a = 0; a < Math.PI * 2; a += 0.01) {
      const x = Math.cos(a) * r * 1.55, y = Math.sin(a) * r * 0.38;
      const isFront = Math.sin(a) > 0;
      if (isFront !== front) continue;
      const rx = x * 0.96 - y * 0.28, ry = x * 0.28 + y * 0.96;
      ctx.fillRect(Math.floor(cx + rx), Math.floor(cy + ry), 1, 1);
    }
  };
  ring(false);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d2 = x * x + y * y;
    if (d2 > r * r + r * 0.6) continue;
    const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
    let light = (-x * 0.55 - y * 0.6) / r * 0.7 + nz * 0.6;
    for (const c of craters) if ((x - c.x) ** 2 + (y - c.y) ** 2 < c.r * c.r) light -= 0.35;
    const th = (BAYER[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)] / 16 - 0.5) * 0.25;
    const v = light + th;
    ctx.fillStyle = v > 0.62 ? cols[0] : v > 0.18 ? cols[1] : cols[2];
    ctx.fillRect(Math.floor(cx + x), Math.floor(cy + y), 1, 1);
  }
  ring(true);
  planetCache.set(key, cv);
  return cv;
}

export function drawPlanet(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, cols: readonly [string, string, string], opts: { ring?: string; craters?: boolean; seed?: number } = {}) {
  const img = planetImage(r, cols, opts);
  ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
}

// ---------- Primitive shapes ----------
export function pixelEllipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string, fill = false) {
  ctx.fillStyle = color;
  if (fill) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      ctx.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
    }
    return;
  }
  const steps = Math.max(24, Math.round((rx + ry) * 4));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    ctx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1);
  }
}

/** Stepped, pixel-style glow made of concentric translucent ellipses. */
export function glow(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha = 0.18, squash = 1) {
  ctx.globalAlpha = alpha;
  for (let i = 3; i >= 1; i--) pixelEllipse(ctx, cx, cy, Math.round((r * i) / 3), Math.round((r * i * squash) / 3), color, true);
  ctx.globalAlpha = 1;
}

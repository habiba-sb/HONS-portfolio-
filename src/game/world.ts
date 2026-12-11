// The playable world: avatar movement, collisions, camera, interaction and rendering of rooms.
import { levels, levelById, type LevelId } from '../content/levels';
import { classStyles } from '../content/content';
import { C } from '../engine/palette';
import { avatar, classIcons, crystals, lectern, lock, ship, star, telescope, terminal } from '../engine/sprites';
import { drawNebula, drawPlanet, drawSpaceBg, drawSprite, drawStars, glow, pixelEllipse, rng } from '../engine/draw';
import { drawTextCentered } from '../engine/pixelFont';
import { Input } from '../engine/input';
import { isComplete, isRead, isUnlocked, type Progress } from '../engine/progress';
import { rooms, type Room, type RoomId, type WorldObj } from './rooms';

type Dir = 'down' | 'up' | 'left' | 'right';
const SPEED = 78;
const REACH = 24;

export class World {
  room: Room = rooms.hub;
  px = 0; py = 0;
  dir: Dir = 'down';
  moving = false;
  t = 0;
  animT = 0;
  beam = 0;                       // > 0 while the beam-in animation plays
  frozen = false;                 // true while a panel/dialog is open
  near: WorldObj | null = null;
  target: { x: number; y: number; obj?: WorldObj; time: number } | null = null;
  input = new Input();
  cam = { x: 0, y: 0 };
  view = { w: 320, h: 200 };
  private floorCache = new Map<RoomId, HTMLCanvasElement>();
  private sparks: { x: number; y: number; vy: number; life: number; c: string }[] = [];

  constructor(public getProgress: () => Progress, public onInteract: (o: WorldObj) => void) {}

  enter(id: RoomId, at?: { x: number; y: number }, beam = false) {
    this.room = rooms[id];
    const p = at ?? this.room.spawn;
    this.px = p.x; this.py = p.y;
    this.dir = 'up';
    this.target = null;
    this.near = null;
    this.beam = beam ? 1.2 : 0;
    this.input.clear();
    this.snapCamera();
  }

  // ---------- interaction ----------
  objState(o: WorldObj) {
    const p = this.getProgress();
    if (o.kind === 'portal') {
      const lv = o.level!;
      return { locked: !isUnlocked(p, lv), done: isComplete(p, lv), fresh: false };
    }
    if (o.kind === 'telescope') return { locked: false, done: isComplete(p, 'inner'), fresh: !isComplete(p, 'inner') };
    if (o.item && this.room.id !== 'hub') return { locked: false, done: isRead(p, this.room.id as LevelId, o.item), fresh: !isRead(p, this.room.id as LevelId, o.item) };
    if (o.kind === 'exit' && this.room.id !== 'hub') return { locked: false, done: false, fresh: isComplete(p, this.room.id as LevelId) };
    return { locked: false, done: false, fresh: false };
  }

  interact() {
    if (this.frozen || this.beam > 0 || !this.near) return;
    this.onInteract(this.near);
  }

  /** Tap/click on the canvas (CSS pixel coords relative to canvas, plus the canvas→logical scale). */
  tap(sx: number, sy: number) {
    if (this.frozen || this.beam > 0) return;
    const wx = sx + this.cam.x, wy = sy + this.cam.y;
    let hit: WorldObj | undefined;
    let best = 30 * 30;
    for (const o of this.room.objs) {
      const cy = o.y - (o.kind === 'portal' ? 22 : 10);
      const d = (wx - o.x) ** 2 + (wy - cy) ** 2;
      if (d < best) { best = d; hit = o; }
    }
    if (hit) {
      if (this.near === hit) { this.onInteract(hit); return; }
      this.target = { x: hit.x, y: hit.y + 14, obj: hit, time: 0 };
    } else {
      this.target = { x: wx, y: wy, time: 0 };
    }
  }

  // ---------- simulation ----------
  update(dt: number) {
    this.t += dt;
    if (this.beam > 0) { this.beam = Math.max(0, this.beam - dt); }
    let { x, y } = this.input.vector();
    if (this.frozen || this.beam > 0) { x = 0; y = 0; this.target = null; }
    if (x || y) this.target = null;
    if (!x && !y && this.target) {
      const tg = this.target;
      tg.time += dt;
      const dx = tg.x - this.px, dy = tg.y - this.py;
      const d = Math.hypot(dx, dy);
      const reached = d < 2 || (tg.obj && this.near === tg.obj && d < 18);
      if (reached || tg.time > 5) {
        this.target = null;
        if (reached && tg.obj && this.near === tg.obj) this.onInteract(tg.obj);
      } else { x = dx / d; y = dy / d; }
    }
    this.moving = !!(x || y);
    if (this.moving) {
      this.animT += dt;
      if (Math.abs(x) > Math.abs(y) + 0.01) this.dir = x < 0 ? 'left' : 'right';
      else this.dir = y < 0 ? 'up' : 'down';
      this.px += x * SPEED * dt; this.py += y * SPEED * dt;
      this.collide();
      if (Math.random() < dt * 6) this.sparks.push({ x: this.px + (Math.random() - 0.5) * 8, y: this.py, vy: -8, life: 0.5, c: this.room.theme.accent });
    } else this.animT = 0;

    // nearest interactable
    let near: WorldObj | null = null, best = REACH * REACH;
    for (const o of this.room.objs) {
      const d = (this.px - o.x) ** 2 + ((this.py - o.y) * 1.3) ** 2;
      if (d < best) { best = d; near = o; }
    }
    this.near = near;

    this.sparks = this.sparks.filter((s) => (s.life -= dt) > 0);
    for (const s of this.sparks) s.y += s.vy * dt;
    if (Math.random() < dt * 3) {
      const r = this.room;
      this.sparks.push({ x: Math.random() * r.w, y: Math.random() * r.h, vy: -4, life: 1.2, c: Math.random() < 0.5 ? C.lav : r.theme.accent });
    }
    this.updateCamera(dt);
  }

  private collide() {
    const r = this.room;
    for (const o of r.objs) {
      if (!o.solid) continue;
      const dx = this.px - o.x, dy = (this.py - o.y) * 1.6;
      const d = Math.hypot(dx, dy);
      if (d < o.solid && d > 0.001) { this.px = o.x + (dx / d) * o.solid; this.py = o.y + (dy / d) * o.solid / 1.6; }
    }
    this.px = Math.max(12, Math.min(r.w - 12, this.px));
    this.py = Math.max(26, Math.min(r.h - 8, this.py));
  }

  private camTarget() {
    const r = this.room, v = this.view;
    const fit = (center: number, size: number, lo: number, hi: number) => (hi - lo < size ? (lo + hi - size) / 2 : Math.max(lo, Math.min(hi - size, center - size / 2)));
    return { x: fit(this.px, v.w, -36, r.w + 36), y: fit(this.py - 12, v.h, -48, r.h + 44) };
  }
  snapCamera() { this.cam = this.camTarget(); }
  private updateCamera(dt: number) {
    const tg = this.camTarget();
    const k = 1 - Math.exp(-dt * 8);
    this.cam.x += (tg.x - this.cam.x) * k;
    this.cam.y += (tg.y - this.cam.y) * k;
  }

  /** Logical-pixel screen position of a world point. */
  toScreen(x: number, y: number) { return { x: x - this.cam.x, y: y - this.cam.y }; }

  // ---------- rendering ----------
  private floor(): HTMLCanvasElement {
    const r = this.room;
    let c = this.floorCache.get(r.id);
    if (c) return c;
    c = document.createElement('canvas');
    const SLAB = 18;
    c.width = r.w + 8; c.height = r.h + SLAB + 8;
    const g = c.getContext('2d')!;
    const R = 14;
    const inside = (x: number, y: number) => {
      const cx = Math.max(R, Math.min(r.w - R, x)), cy = Math.max(R, Math.min(r.h - R, y));
      return (x - cx) ** 2 + (y - cy) ** 2 <= R * R;
    };
    const rand = rng(r.w * 7 + r.h);
    // slab (front face of the floating platform): below the lowest floor pixel of each column
    for (let x = 0; x < r.w; x++) {
      let yb = -1;
      for (let y = r.h - 1; y >= 0; y--) if (inside(x, y)) { yb = y; break; }
      if (yb < 0) continue;
      const depthMax = SLAB - 2 - Math.floor(rand() * 4) - (x < R || x > r.w - R ? 4 : 0);
      for (let d = 1; d <= depthMax; d++) {
        g.fillStyle = d < 3 ? r.theme.rim : (d + (x % 5 === 0 ? 2 : 0)) % 7 < 4 ? r.theme.rimDark : '#120E2A';
        if (d > 3 && rand() < 0.02) g.fillStyle = r.theme.accent;
        g.fillRect(x + 4, yb + d + 4, 1, 1);
      }
    }
    // top surface
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2);
      const tile = ((x >> 4) + (y >> 4)) & 1;
      let col = r.theme.floor[tile];
      const pat = r.theme.pattern ?? 'grid';
      if (pat === 'grid' && (x % 16 === 0 || y % 16 === 0)) col = r.theme.line;
      if (pat === 'diamond') { col = r.theme.floor[0]; if ((x + y) % 16 === 0 || (x - y + 1600) % 16 === 0) col = r.theme.line; }
      if (pat === 'dots') { col = r.theme.floor[((x >> 5) + (y >> 5)) & 1]; if (x % 8 === 4 && y % 8 === 4) col = r.theme.line; }
      if (pat === 'planks') { col = r.theme.floor[(y >> 3) & 1]; if (y % 8 === 0 || (x + ((y >> 3) % 2) * 24) % 48 === 0) col = r.theme.line; }
      if (edge) col = r.theme.rim;
      g.fillStyle = col;
      g.fillRect(x + 4, y + 4, 1, 1);
    }
    // little rivets / glints
    g.fillStyle = r.theme.accent;
    for (let i = 0; i < r.w * r.h / 2400; i++) {
      const x = Math.floor(rand() * (r.w / 16)) * 16, y = Math.floor(rand() * (r.h / 16)) * 16;
      if (inside(x, y) && inside(x + 2, y + 2)) { g.globalAlpha = 0.5; g.fillRect(x + 4, y + 4, 1, 1); g.globalAlpha = 1; }
    }
    // edge lamps along the rim
    for (let x = 24; x < r.w - 20; x += 32) for (const y of [3, r.h - 4]) {
      if (!inside(x, y)) continue;
      g.fillStyle = r.theme.accent; g.fillRect(x + 4, y + 4, 2, 1);
      g.globalAlpha = 0.25; g.fillRect(x + 3, y + 3, 4, 3); g.globalAlpha = 1;
    }
    // central plaza rings in the hub (around the final portal)
    if (r.id === 'hub') {
      const f = r.objs.find((o) => o.level === 'final')!;
      for (const [rx, c] of [[54, r.theme.line], [40, '#26306A'], [30, r.theme.line]] as const) {
        g.fillStyle = c;
        for (let a = 0; a < Math.PI * 2; a += 0.004) g.fillRect(Math.round(f.x + Math.cos(a) * rx) + 4, Math.round(f.y + Math.sin(a) * rx * 0.5) + 4, 1, 1);
      }
    }
    // little crystal clusters near the rim
    for (let i = 0; i < Math.max(4, (r.w + r.h) / 70); i++) {
      const edge = rand() < 0.6;
      const x = Math.floor(edge ? (rand() < 0.5 ? 14 + rand() * 18 : r.w - 30 + rand() * 16) : 30 + rand() * (r.w - 60));
      const y = Math.floor(edge ? 34 + rand() * (r.h - 70) : (rand() < 0.5 ? 14 + rand() * 10 : r.h - 14));
      const c = crystals[Math.floor(rand() * crystals.length)];
      if (!inside(x - 6, y) || !inside(x + 6, y) || r.objs.some((o) => Math.abs(o.x - x) < 34 && Math.abs(o.y - y) < 34) || Math.hypot(r.spawn.x - x, r.spawn.y - y) < 30) continue;
      drawSprite(g, c, x - 1, y - 4, rand() < 0.5);
    }
    // dotted star path connecting the hub portals in order
    if (r.path) {
      const pts = [r.spawn, ...r.objs.map((o) => ({ x: o.x, y: o.y + 4 }))];
      g.fillStyle = C.lav;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 7);
        for (let k = 2; k < n - 1; k++) {
          const x = a.x + ((b.x - a.x) * k) / n, y = a.y + ((b.y - a.y) * k) / n;
          g.globalAlpha = 0.45; g.fillRect(Math.round(x) + 4, Math.round(y) + 4, 2, 1);
        }
      }
      g.globalAlpha = 1;
    }
    this.floorCache.set(r.id, c);
    return c;
  }

  render(ctx: CanvasRenderingContext2D) {
    const { w: vw, h: vh } = this.view;
    const cam = { x: Math.round(this.cam.x), y: Math.round(this.cam.y) };
    drawSpaceBg(ctx, vw, vh);
    drawNebula(ctx, cam.x, cam.y, vw, vh);
    drawStars(ctx, cam.x, cam.y, vw, vh, this.t);
    for (const p of this.room.theme.planets) drawPlanet(ctx, p.x - cam.x * 0.3, p.y - cam.y * 0.3, p.r, p.cols, { ring: p.ring, craters: true, seed: p.r });

    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    // floating bob of the whole platform is subtle; keep static for readability
    ctx.drawImage(this.floor(), -4, -4);

    // depth-sorted drawables
    const items: { y: number; draw: () => void }[] = this.room.objs.map((o) => ({ y: o.y, draw: () => this.drawObj(ctx, o) }));
    items.push({ y: this.py, draw: () => this.drawAvatar(ctx) });
    items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());

    for (const s of this.sparks) { ctx.globalAlpha = Math.min(1, s.life * 2); ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
    ctx.globalAlpha = 1;

    // portal/level labels in the hub
    if (this.room.id === 'hub') for (const o of this.room.objs) {
      const lv = levelById(o.level!);
      const st = this.objState(o);
      drawTextCentered(ctx, lv.num, o.x, o.y - 52 + Math.round(Math.sin(this.t * 2 + o.x) * 1), st.locked ? '#6B6F8E' : C.gold, 1, C.void);
    }
    ctx.restore();
  }

  private drawAvatar(ctx: CanvasRenderingContext2D) {
    const frame = this.moving ? Math.floor(this.animT * 8) % 4 : 0;
    const set = this.dir === 'up' ? avatar.up : this.dir === 'down' ? avatar.down : avatar.side;
    const x = Math.round(this.px - 9), y = Math.round(this.py - 22);
    pixelEllipse(ctx, Math.round(this.px), Math.round(this.py), 6, 2, 'rgba(5,6,15,0.55)', true);
    if (this.beam > 0) {
      const k = this.beam / 1.2;
      glow(ctx, this.px, this.py - 10, 16, C.cyan, 0.25 * k + 0.05);
      ctx.fillStyle = C.lav;
      ctx.globalAlpha = 0.5 * k;
      ctx.fillRect(Math.round(this.px - 7), -200, 14, this.py + 200);
      ctx.globalAlpha = 1 - k;
      drawSprite(ctx, set[0], x, y, this.dir === 'left');
      ctx.globalAlpha = 1;
      return;
    }
    const bob = this.moving && frame % 2 === 1 ? -1 : 0;
    drawSprite(ctx, set[frame], x, y + bob, this.dir === 'left');
  }

  private marker(ctx: CanvasRenderingContext2D, x: number, y: number, kind: 'new' | 'done') {
    const b = Math.round(Math.sin(this.t * 4 + x) * 1.5);
    if (kind === 'done') { drawSprite(ctx, star, x - 4, y - 4 + b); return; }
    ctx.fillStyle = C.void; ctx.fillRect(x - 2, y - 5 + b, 5, 10);
    ctx.fillStyle = C.gold; ctx.fillRect(x - 1, y - 4 + b, 3, 5); ctx.fillRect(x - 1, y + 2 + b, 3, 2);
  }

  private drawObj(ctx: CanvasRenderingContext2D, o: WorldObj) {
    const st = this.objState(o);
    const isNear = this.near === o;
    const t = this.t;
    const ring = isNear ? C.gold : this.room.theme.accent;
    switch (o.kind) {
      case 'portal': {
        const lv = levelById(o.level!);
        pixelEllipse(ctx, o.x, o.y + 1, 18, 7, '#0B1230', true);
        pixelEllipse(ctx, o.x, o.y, 18, 7, st.locked ? '#2E3252' : '#2A3A86', true);
        pixelEllipse(ctx, o.x, o.y, 14, 5, st.locked ? '#262A44' : '#1F2C6E', true);
        pixelEllipse(ctx, o.x, o.y, 18, 7, st.locked ? '#4A4F70' : ring);
        if (!st.locked) {
          const k = (t * 0.8) % 1;
          ctx.globalAlpha = 1 - k; pixelEllipse(ctx, o.x, o.y, Math.round(10 + k * 10), Math.round(4 + k * 4), lv.planet[1]); ctx.globalAlpha = 1;
          glow(ctx, o.x, o.y - 26, 18, lv.planet[1], isNear ? 0.22 : 0.12);
        }
        const bob = Math.round(Math.sin(t * 1.6 + o.x) * 2);
        const cols = st.locked ? (['#7A7F9E', '#4A4F70', '#262A44'] as [string, string, string]) : lv.planet;
        const idx = levels.indexOf(lv);
        drawPlanet(ctx, o.x, o.y - 28 + bob, 11, cols, { ring: idx % 2 === 1 || idx === 5 ? (st.locked ? '#4A4F70' : C.lav) : undefined, craters: idx % 2 === 0, seed: idx + 3 });
        if (st.locked) drawSprite(ctx, lock, o.x - 4, o.y - 32 + bob);
        else if (st.done) this.marker(ctx, o.x + 12, o.y - 40, 'done');
        break;
      }
      case 'exit': {
        pixelEllipse(ctx, o.x, o.y, 16, 6, '#1F2C6E', true);
        const cols = [C.magenta, C.purple, C.ultra, C.cyan];
        for (let i = 0; i < 4; i++) {
          const k = ((t * 0.7 + i / 4) % 1);
          ctx.globalAlpha = 1 - k * 0.8;
          pixelEllipse(ctx, o.x, o.y, Math.round(16 - k * 14), Math.round(6 - k * 5), cols[i]);
        }
        ctx.globalAlpha = 1;
        if (isNear || st.fresh) glow(ctx, o.x, o.y, 18, C.cyan, 0.15, 0.4);
        drawTextCentered(ctx, 'HUB', o.x, o.y - 16 + Math.round(Math.sin(t * 3) * 1), st.fresh ? C.gold : C.lav, 1, C.void);
        break;
      }
      case 'terminal': {
        pixelEllipse(ctx, o.x, o.y, 9, 3, 'rgba(5,6,15,0.5)', true);
        glow(ctx, o.x, o.y - 14, 12, C.cyan, isNear ? 0.25 : 0.1);
        drawSprite(ctx, terminal, o.x - 8, o.y - 17);
        if (Math.sin(t * 9 + o.x) > 0.6) { ctx.fillStyle = C.white; ctx.fillRect(o.x - 4, o.y - 11, 2, 1); }
        this.marker(ctx, o.x, o.y - 26, st.done ? 'done' : 'new');
        break;
      }
      case 'console': {
        pixelEllipse(ctx, o.x, o.y, 22, 6, 'rgba(5,6,15,0.5)', true);
        ctx.fillStyle = '#1B2350'; ctx.fillRect(o.x - 16, o.y - 8, 32, 8);
        ctx.fillStyle = C.purple; ctx.fillRect(o.x - 16, o.y - 8, 32, 2);
        ctx.fillStyle = C.gold; ctx.fillRect(o.x - 12, o.y - 5, 3, 2); ctx.fillRect(o.x + 9, o.y - 5, 3, 2);
        // hologram beam + floating page
        const bob = Math.round(Math.sin(t * 2) * 2);
        ctx.globalAlpha = 0.2; ctx.fillStyle = C.gold;
        ctx.beginPath(); ctx.moveTo(o.x - 4, o.y - 8); ctx.lineTo(o.x - 14, o.y - 30); ctx.lineTo(o.x + 14, o.y - 30); ctx.lineTo(o.x + 4, o.y - 8); ctx.fill();
        ctx.globalAlpha = 1;
        glow(ctx, o.x, o.y - 40 + bob, 20, C.gold, isNear ? 0.25 : 0.12);
        const px = o.x - 10, py = o.y - 56 + bob;
        ctx.fillStyle = C.void; ctx.fillRect(px - 1, py - 1, 22, 30);
        ctx.fillStyle = C.white; ctx.fillRect(px, py, 20, 28);
        ctx.fillStyle = C.magenta; ctx.fillRect(px + 4, py + 3, 12, 2);
        ctx.fillStyle = '#9AA0C0';
        for (let i = 0; i < 6; i++) ctx.fillRect(px + 3, py + 8 + i * 3, i % 3 === 2 ? 9 : 14, 1);
        this.marker(ctx, o.x + 16, o.y - 58, st.done ? 'done' : 'new');
        break;
      }
      case 'pedestal': {
        const cs = classStyles[o.classIdx!];
        pixelEllipse(ctx, o.x, o.y, 9, 3, 'rgba(5,6,15,0.5)', true);
        ctx.fillStyle = '#3A2A5E'; ctx.fillRect(o.x - 6, o.y - 14, 12, 14);
        ctx.fillStyle = '#4E3A78'; ctx.fillRect(o.x - 6, o.y - 14, 3, 14);
        ctx.fillStyle = C.lav; ctx.fillRect(o.x - 8, o.y - 16, 16, 3);
        drawTextCentered(ctx, String(o.classIdx! + 1), o.x, o.y - 10, cs.glow);
        const bob = Math.round(Math.sin(t * 2 + o.x) * 2);
        glow(ctx, o.x, o.y - 30 + bob, 14, cs.glow, isNear ? 0.3 : 0.15);
        pixelEllipse(ctx, o.x, o.y - 30 + bob, 9, 9, cs.color, true);
        pixelEllipse(ctx, o.x, o.y - 30 + bob, 9, 9, cs.glow);
        const icon = classIcons[cs.icon];
        const iw = Math.max(...icon.rows.map((r) => r.length)) + 2, ih = icon.rows.length + 2;
        drawSprite(ctx, icon, o.x - Math.floor(iw / 2), o.y - 30 + bob - Math.floor(ih / 2));
        this.marker(ctx, o.x, o.y - 48 + bob, st.done ? 'done' : 'new');
        break;
      }
      case 'lectern': {
        pixelEllipse(ctx, o.x, o.y, 11, 3, 'rgba(5,6,15,0.5)', true);
        glow(ctx, o.x, o.y - 14, 16, C.cyan, isNear ? 0.25 : 0.12);
        drawSprite(ctx, lectern, o.x - 9, o.y - 15);
        // drifting page sparkles above the book
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.5 + i / 3) % 1;
          ctx.globalAlpha = 1 - k; ctx.fillStyle = C.lav;
          ctx.fillRect(Math.round(o.x - 6 + i * 6 + Math.sin(t + i) * 2), Math.round(o.y - 18 - k * 14), 2, 2);
        }
        ctx.globalAlpha = 1;
        this.marker(ctx, o.x, o.y - 30, st.done ? 'done' : 'new');
        break;
      }
      case 'telescope': {
        pixelEllipse(ctx, o.x, o.y, 10, 3, 'rgba(5,6,15,0.5)', true);
        glow(ctx, o.x + 6, o.y - 14, 14, C.orchid, isNear ? 0.25 : 0.1);
        drawSprite(ctx, telescope, o.x - 8, o.y - 13);
        this.marker(ctx, o.x, o.y - 26, st.done ? 'done' : 'new');
        break;
      }
      case 'ship': {
        pixelEllipse(ctx, o.x, o.y, 24, 6, '#0E1430', true);
        pixelEllipse(ctx, o.x, o.y, 24, 6, isNear ? C.gold : C.amber);
        const bob = Math.round(Math.sin(t * 1.5) * 1.5);
        glow(ctx, o.x, o.y - 10, 26, C.gold, isNear ? 0.22 : 0.1, 0.6);
        drawSprite(ctx, ship, o.x - 17, o.y - 22 + bob);
        if (Math.floor(t * 10) % 2) { ctx.fillStyle = C.gold; ctx.fillRect(o.x - 18, o.y - 14 + bob, 2, 2); }
        this.marker(ctx, o.x, o.y - 32, st.done ? 'done' : 'new');
        break;
      }
    }
  }
}

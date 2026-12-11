import { useCallback, useEffect, useRef, useState } from 'react';
import { levelById, levels, type LevelId } from '../content/levels';
import { playerDialogues, type Line } from '../content/player';
import { site } from '../content/site';
import { sfx } from '../engine/audio';
import { isUnlocked, progressStore, readCount, useProgress, isComplete } from '../engine/progress';
import { hubSpawnFor, rooms, type RoomId, type WorldObj } from '../game/rooms';
import { World } from '../game/world';
import { DialogueBox } from '../components/DialogueBox';
import { DPad } from '../components/DPad';
import { Hud } from '../components/Hud';
import { StarMap } from '../components/StarMap';
import { Tutorial } from '../components/Tutorial';
import { PlayerIdPanel } from '../levels/PlayerIdPanel';
import { CVPanel } from '../levels/CVPanel';
import { ReflectionPanel } from '../levels/ReflectionPanel';
import { FlipbookPanel } from '../levels/Flipbook';
import { InnerUniverse } from '../levels/InnerUniverse';
import { FinalJourney } from '../levels/FinalJourney';

export interface GameStart { room: RoomId; intro: boolean }
interface Props { start: GameStart; runWarp: (mid: () => void) => void; onFinish: () => void; onTitle: () => void }

interface Dialog { title?: string; speaker: string; lines: Line[]; onDone: () => void }
interface Toast { id: number; head: string; text: string }

const TARGET = 230; // approx. logical pixels on the shorter screen side
const isTouch = () => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

export function GameScreen({ start, runWarp, onFinish, onTitle }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const [roomId, setRoomId] = useState<RoomId>(start.room);
  const [panel, setPanel] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [banner, setBanner] = useState<{ key: number; lv: string; name: string; sub: string } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [near, setNear] = useState<WorldObj | null>(null);
  const [touch] = useState(isTouch);
  const progress = useProgress();
  const busy = useRef(false); // true during a warp

  const toast = useCallback((head: string, text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, head, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  /** Records that an item was viewed and celebrates level completion. */
  const markRead = useCallback((level: LevelId, item: string) => {
    const completed = progressStore.markRead(level, item);
    if (completed) {
      sfx.complete();
      const i = levels.findIndex((l) => l.id === completed);
      const next = levels[i + 1];
      toast(`LEVEL ${levels[i].num} COMPLETE!`, next ? `Level ${next.num}: ${next.name} is now unlocked.` : 'Every level explored. Thank you for playing!');
    }
  }, [toast]);

  // ---------- world setup ----------
  const onInteractRef = useRef<(o: WorldObj) => void>(() => {});
  const worldRef = useRef<World>();
  if (!worldRef.current) {
    worldRef.current = new World(progressStore.get, (o) => onInteractRef.current(o));
    worldRef.current.enter(start.room, undefined, start.intro);
  }
  const world = worldRef.current;

  const showBanner = useCallback((id: RoomId) => {
    if (id === 'hub') { setBanner({ key: Date.now(), lv: 'STAR HUB', name: 'The Honors Universe', sub: 'Choose a planet to explore' }); return; }
    const lv = levelById(id);
    setBanner({ key: Date.now(), lv: `LEVEL ${lv.num}`, name: lv.name, sub: lv.subtitle });
  }, []);

  const travel = useCallback((to: RoomId, at?: { x: number; y: number }) => {
    if (busy.current) return;
    busy.current = true;
    sfx.warp();
    setPanel(null);
    runWarp(() => {
      world.enter(to, at);
      setRoomId(to);
      busy.current = false;
      showBanner(to);
    });
  }, [runWarp, world, showBanner]);

  const goHub = useCallback(() => travel('hub', roomId === 'hub' ? undefined : hubSpawnFor(roomId as LevelId)), [travel, roomId]);

  onInteractRef.current = (o: WorldObj) => {
    const [kind, arg] = o.action.split(':');
    if (kind === 'enter') {
      const lv = arg as LevelId;
      if (!isUnlocked(progressStore.get(), lv)) {
        sfx.deny();
        const i = levels.findIndex((l) => l.id === lv);
        toast('LOCKED', `Complete Level ${levels[i - 1].num}: ${levels[i - 1].name} first, or turn on Explorer mode in the Star Map.`);
        return;
      }
      travel(lv);
    } else if (kind === 'hub') {
      goHub();
    } else if (kind === 'dialog') {
      const d = playerDialogues.find((x) => x.id === arg)!;
      sfx.open();
      setDialog({ title: d.title, speaker: d.speaker, lines: d.lines, onDone: () => { setDialog(null); markRead('player', d.id); } });
    } else if (kind === 'panel') {
      sfx.open();
      setPanel(arg);
      if (arg === 'player-id') markRead('player', 'id');
      if (arg === 'cv') markRead('cv', 'cv');
      if (arg.startsWith('class-')) markRead('archive', arg);
    }
  };

  // ---------- intro sequence (first arrival in Level 01) ----------
  useEffect(() => {
    if (!start.intro) { showBanner(start.room); return; }
    const t = window.setTimeout(() => {
      setDialog({
        speaker: 'SYSTEM', lines: site.welcome.map((text) => ({ speaker: 'SYSTEM', text })).concat([{ speaker: 'SYSTEM', text: 'This is the Launch Bay: Level 01, Meet the Player. Walk up to the glowing terminals marked with ! to discover who I am.' }]),
        onDone: () => {
          setDialog(null);
          progressStore.update({ introSeen: true });
          showBanner('player');
          if (!progressStore.get().tutorialSeen) setPanel('tutorial');
        },
      });
    }, 1300);
    return () => clearTimeout(t);
  }, [start, showBanner]);

  // dev-only hook used by automated tests (stripped from production builds)
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as unknown as { __hons: unknown }).__hons = { world, setPanel, travel };
  }, [world, travel]);

  // freeze the avatar whenever something is open
  useEffect(() => { world.frozen = !!(panel || dialog); if (panel || dialog) world.input.clear(); }, [panel, dialog, world]);

  // ---------- render loop ----------
  useEffect(() => {
    const cv = canvasRef.current!;
    const ctx = cv.getContext('2d')!;
    const buf = document.createElement('canvas');
    const bctx = buf.getContext('2d')!;
    let scale = 3, dpr = 1, raf = 0, last = performance.now(), lastNear: WorldObj | null = null;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
      cv.width = W; cv.height = H;
      scale = Math.max(2, Math.round(Math.min(W, H) / TARGET));
      buf.width = Math.ceil(W / scale); buf.height = Math.ceil(H / scale);
      world.view = { w: buf.width, h: buf.height };
      world.snapCamera();
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      world.update(dt);
      world.render(bctx);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf, 0, 0, buf.width * scale, buf.height * scale);
      // prompt bubble position
      const n = world.frozen ? null : world.near;
      if (n !== lastNear) { lastNear = n; setNear(n); }
      if (n && promptRef.current) {
        const s = world.toScreen(n.x, n.y - (n.kind === 'portal' ? 60 : n.kind === 'console' ? 66 : n.kind === 'pedestal' ? 56 : n.kind === 'exit' ? 22 : 36));
        promptRef.current.style.left = `${(s.x * scale) / dpr}px`;
        promptRef.current.style.top = `${(s.y * scale) / dpr}px`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    (cv as HTMLCanvasElement & { _tap?: (x: number, y: number) => void })._tap = (x, y) => world.tap((x * dpr) / scale, (y * dpr) / scale);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [world]);

  // ---------- keyboard ----------
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (busy.current) return;
      if (panel || dialog) return; // windows handle their own keys
      if (e.target instanceof HTMLInputElement) return;
      if (world.input.keydown(e.code)) { e.preventDefault(); return; }
      if (e.repeat) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement && document.activeElement !== document.body && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault(); world.interact();
      } else if (e.key === 'm' || e.key === 'M') { sfx.select(); setPanel('starmap'); }
      else if (e.key === 'h' || e.key === 'H' || e.key === '?') { sfx.select(); setPanel('tutorial'); }
    };
    const up = (e: KeyboardEvent) => world.input.keyup(e.code);
    const blur = () => world.input.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  }, [panel, dialog, world]);

  const closePanel = useCallback(() => {
    if (panel === 'tutorial') progressStore.update({ tutorialSeen: true });
    setPanel(null);
    // return focus to the page so keys move the avatar again
    (document.activeElement as HTMLElement | null)?.blur?.();
  }, [panel]);

  const room = rooms[roomId];
  const nearState = near ? world.objState(near) : null;
  const nearLevel = near?.kind === 'portal' ? levelById(near.level!) : null;
  const key = touch ? 'A' : 'SPACE';

  return (
    <div className="game">
      <canvas
        ref={canvasRef}
        className="game-canvas pixel"
        aria-label={`Game world: ${room.title}. Use arrow keys to move and Space to interact, or use the Star Map button to navigate.`}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          (e.currentTarget as HTMLCanvasElement & { _tap?: (x: number, y: number) => void })._tap?.(e.clientX - r.left, e.clientY - r.top);
        }}
      />

      <Hud room={roomId} roomTitle={room.title} onMap={() => setPanel('starmap')} onHelp={() => { sfx.select(); setPanel('tutorial'); }} onHub={goHub} />

      {near && !nearLevel && (
        <div ref={promptRef} className="prompt win">
          <kbd>{key}</kbd>{near.label}
        </div>
      )}
      {near && nearLevel && (
        <>
          <div ref={promptRef} className="prompt win"><kbd>{key}</kbd>{nearState?.locked ? 'Locked' : 'Enter'}</div>
          <div className="info-card win">
            <span className="num">{nearLevel.num}</span>
            <span className="name">{nearLevel.name}</span>
            <span className="desc">{nearLevel.description}</span>
            <span className={`status ${nearState?.locked ? 'locked' : ''}`}>
              {nearState?.locked ? `Locked · finish Level ${levels[levels.indexOf(nearLevel) - 1].num} first`
                : isComplete(progress, nearLevel.id) ? '★ Complete · revisit anytime'
                : `Discovered ${readCount(progress, nearLevel.id)} / ${nearLevel.items.length}`}
            </span>
            {touch && <button className="pbtn sm gold go" onClick={() => world.interact()}>{nearState?.locked ? 'Locked' : 'Enter ▶'}</button>}
          </div>
        </>
      )}

      {banner && <div key={banner.key} className="level-banner"><div className="lv">{banner.lv}</div><div className="nm">{banner.name}</div><div className="sb">{banner.sub}</div></div>}
      <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast win gold"><b>{t.head}</b>{t.text}</div>)}</div>

      {touch && !panel && !dialog && <DPad input={world.input} onAction={() => world.interact()} />}

      {dialog && <DialogueBox {...dialog} />}

      {panel === 'tutorial' && <Tutorial touch={touch} onClose={closePanel} />}
      {panel === 'starmap' && <StarMap current={roomId} onClose={closePanel} onTitle={onTitle} onWarp={(id) => { if (id === 'hub') travel('hub'); else travel(id); }} />}
      {panel === 'player-id' && <PlayerIdPanel onClose={closePanel} />}
      {panel === 'cv' && <CVPanel onClose={closePanel} />}
      {panel?.startsWith('class-') && (
        <ReflectionPanel index={Number(panel.slice(6)) - 1} onClose={closePanel} onNavigate={(i) => { setPanel(`class-${i + 1}`); markRead('archive', `class-${i + 1}`); }} />
      )}
      {panel === 'flipbook' && <FlipbookPanel onClose={closePanel} onFinished={() => markRead('interview', 'last-page')} />}
      {panel === 'inner' && <InnerUniverse onClose={closePanel} onRead={(n) => markRead('inner', `m${n}`)} />}
      {panel === 'final' && <FinalJourney onClose={closePanel} onComplete={() => { markRead('final', 'mission'); progressStore.update({ finished: true }); setPanel(null); onFinish(); }} />}
    </div>
  );
}

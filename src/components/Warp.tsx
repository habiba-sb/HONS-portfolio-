import { useEffect, useRef } from 'react';
import { C } from '../engine/palette';

/** Full-screen warp-speed transition. Calls onMid at the peak (swap scenes there) and onEnd when finished. */
export function Warp({ onMid, onEnd, duration = 1300 }: { onMid: () => void; onEnd: () => void; duration?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cb = useRef({ onMid, onEnd });
  cb.current = { onMid, onEnd };
  useEffect(() => {
    const cv = ref.current!;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const D = reduce ? 400 : duration;
    const scale = 3;
    const w = (cv.width = Math.ceil(window.innerWidth / scale));
    const h = (cv.height = Math.ceil(window.innerHeight / scale));
    const ctx = cv.getContext('2d')!;
    const stars = Array.from({ length: 160 }, () => ({ a: Math.random() * Math.PI * 2, d: Math.random() * 0.9 + 0.05, c: [C.white, C.lav, C.cyan, C.orchid, C.pink][Math.floor(Math.random() * 5)] }));
    const t0 = performance.now();
    let mid = false, raf = 0;
    const frame = (now: number) => {
      const k = Math.min(1, (now - t0) / D);
      const cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2;
      // fade in → streak → white flash → fade out
      const alpha = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = C.void; ctx.fillRect(0, 0, w, h);
      const speed = Math.sin(Math.min(1, k * 1.25) * Math.PI);
      for (const s of stars) {
        s.d += 0.004 + speed * 0.03;
        if (s.d > 1) s.d = 0.05;
        const len = 0.02 + speed * 0.25;
        const r1 = s.d * R, r2 = Math.max(0, s.d - len) * R;
        ctx.strokeStyle = s.c; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.round(cx + Math.cos(s.a) * r2), Math.round(cy + Math.sin(s.a) * r2));
        ctx.lineTo(Math.round(cx + Math.cos(s.a) * r1), Math.round(cy + Math.sin(s.a) * r1));
        ctx.stroke();
      }
      if (k > 0.45 && k < 0.7) { ctx.globalAlpha = alpha * (1 - Math.abs(k - 0.575) / 0.125) * 0.8; ctx.fillStyle = C.lav; ctx.fillRect(0, 0, w, h); }
      ctx.globalAlpha = 1;
      if (!mid && k >= 0.55) { mid = true; cb.current.onMid(); }
      if (k < 1) raf = requestAnimationFrame(frame); else cb.current.onEnd();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [duration]);
  return <canvas ref={ref} className="warp pixel" aria-hidden="true" />;
}

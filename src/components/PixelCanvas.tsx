import { useEffect, useRef } from 'react';

export type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void;

/** A full-size canvas rendered at low resolution and scaled up with crisp pixels. */
export function PixelCanvas({ draw, target = 200, className = '' }: { draw: DrawFn; target?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const buf = document.createElement('canvas');
    const b = buf.getContext('2d')!;
    let scale = 3, raf = 0, t0 = performance.now(), last = t0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
      cv.width = W; cv.height = H;
      scale = Math.max(2, Math.round(Math.min(W, H) / target));
      buf.width = Math.ceil(W / scale); buf.height = Math.ceil(H / scale);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      drawRef.current(b, buf.width, buf.height, (now - t0) / 1000, dt);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf, 0, 0, buf.width * scale, buf.height * scale);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [target]);
  return <canvas ref={ref} className={`pixel-canvas pixel ${className}`} aria-hidden="true" />;
}

import { useEffect, useRef } from 'react';
import { spriteImage } from '../engine/draw';
import type { SpriteDef } from '../engine/sprites';

/** Renders a sprite as a crisp, scaled-up canvas element. */
export function SpriteImg({ def, scale = 6, flip = false, className = '', label }: { def: SpriteDef; scale?: number; flip?: boolean; className?: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const img = spriteImage(def, flip);
  useEffect(() => {
    const c = ref.current!;
    c.width = img.width; c.height = img.height;
    c.getContext('2d')!.drawImage(img, 0, 0);
  }, [img]);
  return <canvas ref={ref} className={`pixel ${className}`} style={{ width: img.width * scale, height: img.height * scale }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

// Keyboard + virtual D-pad state. Movement is read every frame by the world.
const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

export class Input {
  private held = new Set<string>();
  pad = { x: 0, y: 0 };
  enabled = true;

  keydown(code: string) { if (KEYS[code]) { this.held.add(code); return true; } return false; }
  keyup(code: string) { this.held.delete(code); }
  clear() { this.held.clear(); this.pad = { x: 0, y: 0 }; }

  vector() {
    let x = this.pad.x, y = this.pad.y;
    for (const k of this.held) { x += KEYS[k][0]; y += KEYS[k][1]; }
    x = Math.max(-1, Math.min(1, x)); y = Math.max(-1, Math.min(1, y));
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }
}

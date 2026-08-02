/**
 * Conway's Game of Life, B3/S23, toroidal wraparound.
 *
 * Framework-agnostic on purpose - it owns a canvas and nothing else, so the
 * hero background, the five work-row canvases and the story playground are all
 * the same code. Ported from the design reference, with flat typed arrays
 * instead of nested object grids and device-pixel-snapped drawing.
 *
 * Two things the design cares about and this preserves:
 *  - Ticks are gated on elapsed time inside rAF, so the automaton runs at
 *    8-12 gen/sec while drawing (and fading) at display rate. Never a raw
 *    rAF-per-generation loop.
 *  - Cells are hard-edged: integer fillRect, no paths, no antialiasing.
 */

export type Pattern = ReadonlyArray<readonly [number, number]>;

export interface AutomatonOptions {
  cols: number;
  rows: number;
  /** Drawn size of a live cell, in CSS px. */
  cellPx: number;
  /** Dead space between cells, in CSS px. */
  gapPx: number;
  /** Milliseconds between generations. 100ms ~= 10 gen/sec. */
  tickMs: number;
  /** Live cells get a random opacity in [min, max] so the field reads as texture. */
  opacityMin: number;
  opacityMax: number;
  /** Recently-died cells fade out over this many ms rather than vanishing. */
  fadeMs?: number;
  onStep?: (generation: number) => void;
}

export interface Automaton {
  readonly pitch: number;
  readonly cols: number;
  readonly rows: number;
  start(): void;
  stop(): void;
  /** Advance exactly one generation and redraw. */
  stepOnce(): void;
  clear(): void;
  randomize(density: number): void;
  seed(pattern: Pattern, offsetX: number, offsetY: number): void;
  /** Sprinkle live cells in a square radius - used for the hero's cursor trail. */
  seedAt(cx: number, cy: number, radius: number, density: number): void;
  toggleAt(gx: number, gy: number): void;
  /** Redraw current state without stepping. */
  redraw(): void;
  isRunning(): boolean;
  generation(): number;
  /** Live cell count. Used to detect a field that has burnt itself out. */
  population(): number;
  /**
   * Cells that changed state on the last generation. A field can be well
   * populated and still be visually dead - all still lifes, nothing moving -
   * so this, not population, is what says whether anything is happening.
   */
  activity(): number;
  destroy(): void;
}

const DEFAULT_FADE_MS = 400;

export function createAutomaton(
  canvas: HTMLCanvasElement,
  opts: AutomatonOptions
): Automaton {
  const {
    cols,
    rows,
    cellPx,
    gapPx,
    tickMs,
    opacityMin,
    opacityMax,
    fadeMs = DEFAULT_FADE_MS,
    onStep,
  } = opts;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");

  const pitch = cellPx + gapPx;
  const cssWidth = cols * pitch;
  const cssHeight = rows * pitch;

  // Snap to device pixels so cell edges stay hard on HiDPI displays.
  const dpr =
    typeof window !== "undefined" ? Math.max(1, Math.round(window.devicePixelRatio || 1)) : 1;
  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  const size = cols * rows;
  let alive = new Uint8Array(size);
  let next = new Uint8Array(size);
  const deathAt = new Float64Array(size);
  const opacity = new Float32Array(size);

  const randomOpacity = () => opacityMin + Math.random() * (opacityMax - opacityMin);
  for (let i = 0; i < size; i++) opacity[i] = randomOpacity();

  let running = false;
  let rafId: number | null = null;
  let lastTick = 0;
  let generation = 0;
  let lastChanged = 0;
  let destroyed = false;

  const idx = (x: number, y: number) => y * cols + x;

  function neighbors(x: number, y: number): number {
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) {
      const ny = (y + dy + rows) % rows;
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = (x + dx + cols) % cols;
        count += alive[ny * cols + nx];
      }
    }
    return count;
  }

  function step(now: number): void {
    let changed = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = idx(x, y);
        const n = neighbors(x, y);
        const wasAlive = alive[i] === 1;
        const willLive = wasAlive ? n === 2 || n === 3 : n === 3;
        next[i] = willLive ? 1 : 0;
        if (wasAlive !== willLive) changed++;
        if (wasAlive && !willLive) deathAt[i] = now;
        if (!wasAlive && willLive) opacity[i] = randomOpacity();
      }
    }
    lastChanged = changed;
    const swap = alive;
    alive = next;
    next = swap;
    generation++;
    onStep?.(generation);
  }

  function draw(now: number): void {
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    const cell = cellPx * dpr;
    const step_ = pitch * dpr;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = idx(x, y);
        let a = 0;
        if (alive[i] === 1) {
          a = opacity[i];
        } else if (deathAt[i] > 0) {
          const elapsed = now - deathAt[i];
          if (elapsed < fadeMs) a = opacity[i] * (1 - elapsed / fadeMs);
        }
        if (a > 0.002) {
          ctx!.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          ctx!.fillRect(x * step_, y * step_, cell, cell);
        }
      }
    }
  }

  function loop(now: number): void {
    if (!running) return;
    if (!lastTick) lastTick = now;
    if (now - lastTick >= tickMs) {
      step(now);
      // Absorb drift without a burst of catch-up generations after a tab
      // has been backgrounded.
      lastTick = now;
    }
    draw(now);
    rafId = requestAnimationFrame(loop);
  }

  return {
    pitch,
    cols,
    rows,
    start() {
      if (running || destroyed) return;
      running = true;
      lastTick = 0;
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
    },
    stepOnce() {
      const now = performance.now();
      step(now);
      draw(now);
    },
    clear() {
      alive.fill(0);
      deathAt.fill(0);
      draw(performance.now());
    },
    randomize(density: number) {
      const now = performance.now();
      for (let i = 0; i < size; i++) {
        alive[i] = Math.random() < density ? 1 : 0;
        deathAt[i] = 0;
        opacity[i] = randomOpacity();
      }
      draw(now);
    },
    seed(pattern: Pattern, offsetX: number, offsetY: number) {
      for (const [px, py] of pattern) {
        const gx = (((px + offsetX) % cols) + cols) % cols;
        const gy = (((py + offsetY) % rows) + rows) % rows;
        alive[idx(gx, gy)] = 1;
      }
      draw(performance.now());
    },
    seedAt(cx: number, cy: number, radius: number, density: number) {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.random() >= density) continue;
          const gx = (((cx + dx) % cols) + cols) % cols;
          const gy = (((cy + dy) % rows) + rows) % rows;
          alive[idx(gx, gy)] = 1;
        }
      }
      if (!running) draw(performance.now());
    },
    toggleAt(gx: number, gy: number) {
      if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return;
      const i = idx(gx, gy);
      alive[i] = alive[i] === 1 ? 0 : 1;
      if (alive[i] === 0) deathAt[i] = performance.now();
      draw(performance.now());
    },
    redraw() {
      draw(performance.now());
    },
    isRunning() {
      return running;
    },
    generation() {
      return generation;
    },
    population() {
      let n = 0;
      for (let i = 0; i < size; i++) n += alive[i];
      return n;
    },
    activity() {
      return lastChanged;
    },
    destroy() {
      this.stop();
      destroyed = true;
    },
  };
}

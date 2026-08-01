/**
 * Fallback marks for tools with no brand icon (or whose only available icon
 * would misrepresent them, e.g. OAuth -> Auth0's company logo).
 *
 * Rather than a generic dot, each gets a real Game of Life still life or
 * oscillator drawn on a 4x4 grid. Same solid-fill weight as the brand marks,
 * same hard edges as the automaton, and it keeps the page's one idea intact.
 */

type Cells = ReadonlyArray<readonly [number, number]>;

const SHAPES = {
  block: [
    [1, 1],
    [2, 1],
    [1, 2],
    [2, 2],
  ],
  tub: [
    [1, 0],
    [0, 1],
    [2, 1],
    [1, 2],
  ],
  boat: [
    [0, 0],
    [1, 0],
    [0, 1],
    [2, 1],
    [1, 2],
  ],
  glider: [
    [1, 0],
    [2, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  blinker: [
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  toad: [
    [1, 0],
    [2, 0],
    [3, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  beehive: [
    [1, 0],
    [2, 0],
    [0, 1],
    [3, 1],
    [1, 2],
    [2, 2],
  ],
  ship: [
    [0, 0],
    [1, 0],
    [0, 1],
    [2, 1],
    [1, 2],
    [2, 2],
  ],
  loaf: [
    [1, 0],
    [2, 0],
    [0, 1],
    [3, 1],
    [1, 2],
    [3, 2],
    [2, 3],
  ],
  pond: [
    [1, 0],
    [2, 0],
    [0, 1],
    [3, 1],
    [0, 2],
    [3, 2],
    [1, 3],
    [2, 3],
  ],
  beacon: [
    [0, 0],
    [1, 0],
    [0, 1],
    [3, 2],
    [2, 3],
    [3, 3],
  ],
  rPentomino: [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [1, 2],
  ],
  barge: [
    [1, 0],
    [0, 1],
    [2, 1],
    [1, 2],
    [3, 2],
    [2, 3],
  ],
  carrier: [
    [0, 0],
    [1, 0],
    [3, 1],
    [0, 2],
    [3, 2],
    [2, 3],
    [3, 3],
  ],
} as const satisfies Record<string, Cells>;

/** Assigned by hand so no two neighbours in a category share a shape. */
const GLYPH_FOR: Record<string, keyof typeof SHAPES> = {
  GLSL: "glider",
  SQL: "block",
  Echo: "blinker",
  "Gorilla WS": "toad",
  Jotai: "tub",
  Zustand: "boat",
  "Cannon.js": "rPentomino",
  Azure: "beehive",
  gRPC: "ship",
  "REST APIs": "loaf",
  WebSockets: "beacon",
  CMS: "pond",
  Cookies: "barge",
  OAuth: "carrier",
};

/** 4 cells of 5px with 1px gaps, centred in a 24x24 box. */
const CELL = 5;
const GAP = 1;
const OFFSET = (24 - (4 * CELL + 3 * GAP)) / 2;

export interface GlyphRect {
  x: number;
  y: number;
  size: number;
}

export function glyphRects(name: string): GlyphRect[] | null {
  const shape = GLYPH_FOR[name];
  if (!shape) return null;
  return SHAPES[shape].map(([x, y]) => ({
    x: OFFSET + x * (CELL + GAP),
    y: OFFSET + y * (CELL + GAP),
    size: CELL,
  }));
}

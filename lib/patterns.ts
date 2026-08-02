import type { Pattern } from "./automaton";

/** Seeds used by the work-row canvases - one per project, all short-lived. */
export const PATTERNS = {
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
  beacon: [
    [0, 0],
    [1, 0],
    [0, 1],
    [3, 2],
    [2, 3],
    [3, 3],
  ],
  lwss: [
    [1, 0],
    [4, 0],
    [0, 1],
    [0, 2],
    [4, 2],
    [0, 3],
    [1, 3],
    [2, 3],
    [3, 3],
  ],
} as const satisfies Record<string, Pattern>;

export type PatternName = keyof typeof PATTERNS;

/** Small stable shapes - they never move, so they anchor the field's texture. */
export const STILL_LIFES: Pattern[] = [
  // block
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  // beehive
  [
    [1, 0],
    [2, 0],
    [0, 1],
    [3, 1],
    [1, 2],
    [2, 2],
  ],
  // loaf
  [
    [1, 0],
    [2, 0],
    [0, 1],
    [3, 1],
    [1, 2],
    [3, 2],
    [2, 3],
  ],
  // boat
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [2, 1],
    [1, 2],
  ],
];

/** Period-2 shapes - they pulse in place without drifting or dying. */
export const OSCILLATORS: Pattern[] = [
  PATTERNS.blinker,
  PATTERNS.toad,
  PATTERNS.beacon,
];

/** Shapes that travel. On a toroidal grid they run forever. */
export const SPACESHIPS: Pattern[] = [PATTERNS.glider, PATTERNS.lwss];

function bounds(pattern: Pattern): [number, number] {
  let w = 0;
  let h = 0;
  for (const [x, y] of pattern) {
    if (x + 1 > w) w = x + 1;
    if (y + 1 > h) h = y + 1;
  }
  return [w, h];
}

/**
 * Rotates by `rot` quarter-turns and optionally mirrors, so a single glider
 * definition can be scattered heading in any of eight directions.
 */
export function transform(pattern: Pattern, rot: number, flip: boolean): Pattern {
  let [w, h] = bounds(pattern);
  let cells: Array<readonly [number, number]> = pattern.map(([x, y]) => [x, y] as const);

  if (flip) cells = cells.map(([x, y]) => [w - 1 - x, y] as const);

  for (let i = 0; i < (((rot % 4) + 4) % 4); i++) {
    cells = cells.map(([x, y]) => [h - 1 - y, x] as const);
    [w, h] = [h, w];
  }

  return cells;
}

/**
 * Eater 1, "the fishhook". Absorbs a glider that strikes it and repairs itself
 * within four generations, so it can keep eating indefinitely.
 */
export const EATER: Pattern = [
  [0, 0],
  [1, 0],
  [0, 1],
  [2, 1],
  [2, 2],
  [2, 3],
  [3, 3],
];

/** Period-3 oscillator, 13x13, four-fold symmetric. */
export const PULSAR: Pattern = [
  ...[2, 3, 4, 8, 9, 10].flatMap((x) => [[x, 0], [x, 5], [x, 7], [x, 12]] as const),
  ...[0, 5, 7, 12].flatMap(
    (x) => [[x, 2], [x, 3], [x, 4], [x, 8], [x, 9], [x, 10]] as const
  ),
] as Pattern;

/**
 * Acorn: seven cells that refuse to settle. A methuselah - it churns for
 * thousands of generations before stabilising.
 */
export const ACORN: Pattern = [
  [1, 0],
  [3, 1],
  [0, 2],
  [1, 2],
  [4, 2],
  [5, 2],
  [6, 2],
];

/** R-pentomino: five cells, ~1100 generations of chaos. */
export const R_PENTOMINO: Pattern = [
  [1, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [1, 2],
];

/** Gosper glider gun - the playground's default seed. */
export const GOSPER_GUN: Pattern = [
  [24, 0],
  [22, 1],
  [24, 1],
  [12, 2],
  [13, 2],
  [20, 2],
  [21, 2],
  [34, 2],
  [35, 2],
  [11, 3],
  [15, 3],
  [20, 3],
  [21, 3],
  [34, 3],
  [35, 3],
  [0, 4],
  [1, 4],
  [10, 4],
  [16, 4],
  [20, 4],
  [21, 4],
  [0, 5],
  [1, 5],
  [10, 5],
  [14, 5],
  [16, 5],
  [17, 5],
  [22, 5],
  [24, 5],
  [10, 6],
  [16, 6],
  [24, 6],
  [11, 7],
  [15, 7],
  [12, 8],
  [13, 8],
];

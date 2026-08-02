import type { Automaton, Pattern } from "./automaton";
import { ACORN, EATER, GOSPER_GUN, PATTERNS, PULSAR, transform } from "./patterns";

/**
 * The playground's grid. The gun/eater/gate placements below are phase-sensitive
 * and were found by simulating every candidate offset and orientation against
 * these dimensions - a glider annihilates cleanly or explodes into debris
 * depending on where in its four-generation cycle it makes contact. Change the
 * grid and the alignments have to be re-derived, not nudged.
 */
export const PLAYGROUND_COLS = 85;
export const PLAYGROUND_ROWS = 40;

export interface Demo {
  id: string;
  label: string;
  /** One line, shown under the grid, explaining what is being watched. */
  caption: string;
  build(auto: Automaton): void;
}

function seedAll(auto: Automaton, items: Array<[Pattern, number, number]>): void {
  auto.clear();
  for (const [pattern, x, y] of items) auto.seed(pattern, x, y);
}

export const DEMOS: Demo[] = [
  {
    id: "gun",
    label: "GLIDER GUN",
    caption:
      "A Gosper glider gun: 36 cells that emit a new glider every 30 generations. On an infinite plane it would grow forever — but this grid wraps, so its own gliders come back around and tear it apart. Which is what the eater is for.",
    build: (auto) => seedAll(auto, [[GOSPER_GUN, 1, 1]]),
  },
  {
    id: "eater",
    label: "GUN + EATER",
    caption:
      "The same gun, with a four-cell “eater” planted 40 cells downrange. Each glider that hits it is absorbed, and the eater repairs itself in four generations — a shield that never wears down.",
    build: (auto) =>
      seedAll(auto, [
        [GOSPER_GUN, 1, 1],
        [transform(EATER, 2, true), 54, 36],
      ]),
  },
  {
    id: "gate",
    label: "COLLIDER",
    caption:
      "Two guns firing into each other. Where the streams cross, gliders annihilate on contact — one stream deleting another is the primitive every logic gate in Life is built from. Shift either gun by one row and it detonates instead.",
    build: (auto) =>
      seedAll(auto, [
        [GOSPER_GUN, 1, 1],
        [transform(GOSPER_GUN, 2, true), 0, 29],
      ]),
  },
  {
    id: "pulsar",
    label: "PULSAR",
    caption:
      "A period-3 oscillator with four-fold symmetry. It never travels and never decays — it just breathes, on a three-generation loop.",
    build: (auto) =>
      seedAll(auto, [
        [PULSAR, 8, 13],
        [PULSAR, 36, 13],
        [PULSAR, 64, 13],
      ]),
  },
  {
    id: "acorn",
    label: "ACORN",
    caption:
      "Seven cells. That is the entire starting state — it then refuses to settle for thousands of generations, throwing off gliders as it goes. Nothing about the seed predicts it.",
    build: (auto) => seedAll(auto, [[ACORN, 39, 18]]),
  },
  {
    id: "fleet",
    label: "FLEET",
    caption:
      "Five lightweight spaceships on parallel tracks, each crossing two cells every four generations. The grid wraps, so they orbit — same speed, so they never collide.",
    build: (auto) =>
      seedAll(auto, [
        [PATTERNS.lwss, 4, 3],
        [PATTERNS.lwss, 20, 11],
        [PATTERNS.lwss, 36, 19],
        [PATTERNS.lwss, 52, 27],
        [PATTERNS.lwss, 68, 35],
      ]),
  },
];

export const DEFAULT_DEMO = DEMOS[1];

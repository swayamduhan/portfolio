import type { Automaton, Pattern } from "./automaton";
import { OSCILLATORS, SPACESHIPS, STILL_LIFES, transform } from "./patterns";

/**
 * Seeding the hero field.
 *
 * A uniform random soup is the obvious choice and the wrong one. Too sparse
 * (the 0.025 this started at) and every cell has under two neighbours, so the
 * whole field is extinct within a few generations. Too dense and it churns
 * violently for a second, then collapses to the same scattered debris anyway.
 *
 * So the soup is set at a density that actually sustains itself, and then
 * seeded with shapes chosen for what they do over time:
 *
 *   - spaceships travel, and the grid wraps, so they never leave and never die
 *   - oscillators pulse in place, giving motion in otherwise settled regions
 *   - still lifes stay put, and give the travellers something to collide with
 *
 * The result keeps moving indefinitely instead of decaying to a static frame.
 */

const SOUP_DENSITY = 0.12;

/** One shape per N cells of grid. Tuned against a ~1900x800 hero. */
const CELLS_PER_SPACESHIP = 1800;
const CELLS_PER_OSCILLATOR = 3200;
const CELLS_PER_STILL_LIFE = 2600;

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function scatter(auto: Automaton, source: readonly Pattern[], count: number): void {
  for (let i = 0; i < count; i++) {
    const shape = transform(
      pick(source),
      Math.floor(Math.random() * 4),
      Math.random() < 0.5
    );
    auto.seed(
      shape,
      Math.floor(Math.random() * auto.cols),
      Math.floor(Math.random() * auto.rows)
    );
  }
}

export function seedHeroField(auto: Automaton): void {
  const area = auto.cols * auto.rows;

  auto.randomize(SOUP_DENSITY);
  scatter(auto, SPACESHIPS, Math.max(6, Math.round(area / CELLS_PER_SPACESHIP)));
  scatter(auto, OSCILLATORS, Math.max(4, Math.round(area / CELLS_PER_OSCILLATOR)));
  scatter(auto, STILL_LIFES, Math.max(5, Math.round(area / CELLS_PER_STILL_LIFE)));
}

/**
 * Left alone, any soup eventually settles: the travellers collide with debris
 * and die, and what remains is all still lifes. Population stays healthy while
 * the field becomes a photograph - which is why this watches *activity* rather
 * than population. Below either threshold, new spaceships are dropped in and
 * the field starts moving again, with no visible reset.
 */
const SPARSE_BELOW = 0.012;
const STALLED_BELOW = 0.004;

export function replenishIfStalled(auto: Automaton): void {
  const area = auto.cols * auto.rows;
  // activity() is O(1); only pay for the O(n) population scan if it passes.
  const stalled = auto.activity() < area * STALLED_BELOW;
  if (!stalled && auto.population() >= area * SPARSE_BELOW) return;

  scatter(auto, SPACESHIPS, Math.max(4, Math.round(area / CELLS_PER_SPACESHIP / 2)));
  scatter(auto, OSCILLATORS, 3);
}

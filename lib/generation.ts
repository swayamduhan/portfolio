/**
 * The footer shows how many generations the hero automaton has run. Routing
 * that through context would re-render the tree ~10x/sec for a single number,
 * so the hero writes here and the footer polls it once a second.
 */
export const generationCounter = { value: 0 };

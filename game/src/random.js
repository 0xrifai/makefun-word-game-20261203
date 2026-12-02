// A tiny seeded random source (mulberry32) so one seed always deals the same seed words.
// The game takes its seed from ?seed=N; without one it rolls a fresh seed each visit.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** The seed from the page's ?seed=N, or a fresh random one when there is none. */
export function seedFromPage() {
  const params = new URLSearchParams(window.location.search);
  const parsed = Number.parseInt(params.get('seed') ?? '', 10);
  return Number.isInteger(parsed) ? parsed : Math.floor(Math.random() * 4294967296);
}

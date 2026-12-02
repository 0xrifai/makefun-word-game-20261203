// The rhyme families: original curated lists, written for this game. Each family is one seed
// word and the words that truly rhyme with it. No list is fetched anywhere; the game plays
// entirely from these lists, so a rhyme is valid only when it appears here.

export const RHYME_FAMILIES = [
  {
    seed: 'LIGHT',
    sound: 'the -IGHT sound',
    rhymes: [
      'bright', 'flight', 'night', 'right', 'sight', 'tight', 'white', 'kite',
      'bite', 'height', 'might', 'quite', 'delight', 'knight', 'slight', 'write',
    ],
  },
  {
    seed: 'FIRE',
    sound: 'the -IRE sound',
    rhymes: [
      'higher', 'dire', 'wire', 'tire', 'choir', 'buyer', 'liar', 'prior',
      'sire', 'mire', 'entire', 'inspire', 'retire', 'require', 'admire', 'desire',
    ],
  },
  {
    seed: 'STONE',
    sound: 'the -ONE sound',
    rhymes: [
      'alone', 'bone', 'clone', 'phone', 'throne', 'blown', 'known', 'grown',
      'prone', 'drone', 'tone', 'zone', 'cyclone', 'overgrown', 'homegrown', 'milestone',
    ],
  },
  {
    seed: 'GOLD',
    sound: 'the -OLD sound',
    rhymes: [
      'old', 'cold', 'bold', 'hold', 'sold', 'told', 'fold', 'mold',
      'scold', 'behold', 'unfold', 'threshold', 'enrolled', 'controlled', 'uphold', 'withhold',
    ],
  },
  {
    seed: 'DREAM',
    sound: 'the -EAM sound',
    rhymes: [
      'steam', 'team', 'beam', 'cream', 'gleam', 'scheme', 'stream', 'supreme',
      'extreme', 'redeem', 'esteem', 'upstream', 'downstream', 'mainstream', 'daydream', 'sunbeam',
    ],
  },
  {
    seed: 'STAR',
    sound: 'the -AR sound',
    rhymes: [
      'far', 'car', 'bar', 'jar', 'scar', 'spar', 'tar', 'guitar',
      'bizarre', 'avatar', 'seminar', 'caviar', 'memoir', 'superstar', 'handlebar', 'minibar',
    ],
  },
];

/** The family for a seed word (case-insensitive), or null when there is none. */
export function familyForSeed(seed) {
  const wanted = String(seed).trim().toUpperCase();
  return RHYME_FAMILIES.find((family) => family.seed === wanted) ?? null;
}

/** True when `word` is a listed rhyme of the family (the seed itself never counts). */
export function isRhyme(family, word) {
  const clean = String(word).trim().toLowerCase();
  if (clean.length === 0 || clean === family.seed.toLowerCase()) return false;
  return family.rhymes.includes(clean);
}

/** The rhyme a player almost typed: the closest listed rhyme, for a helpful hint. */
export function nearestRhyme(family, word) {
  const clean = String(word).trim().toLowerCase();
  let best = null;
  let bestDistance = Infinity;
  for (const rhyme of family.rhymes) {
    const distance = editDistance(clean, rhyme);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = rhyme;
    }
  }
  return bestDistance <= 2 ? best : null;
}

/** Small Levenshtein distance, used only to hint at a near-miss rhyme. */
function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return rows[a.length][b.length];
}

// The forge itself: game state, heat, rounds and scoring. Pure logic, no DOM — the renderer
// reads this state and the input module feeds it guesses. One game is five rounds; each round
// hands the player a seed word and a target heat, and the forge cools every second until the
// player reaches the target or the heat hits zero.
import { RHYME_FAMILIES, isRhyme, nearestRhyme } from './words.js';

export const TOTAL_ROUNDS = 5;
export const START_HEAT = 40;
export const TARGET_HEAT = 100;
export const ROUND_CLEAR_BONUS = 50;
export const WRONG_GUESS_PENALTY = 2;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_END = 'end';

/** Heat a rhyme adds: longer words burn hotter, capped so no single word wins a round. */
export function heatForWord(word) {
  return Math.min(30, 20 + 2 * Math.max(0, word.length - 4));
}

/** How fast the forge cools in a round (heat per second): faster every round. */
export function coolRateForRound(roundIndex) {
  return 1.0 + roundIndex * 0.35;
}

/** A fresh game: the seed order is shuffled once from the seeded random source. */
export function createForgeGame(random) {
  const order = RHYME_FAMILIES.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    screen: SCREEN_TITLE,
    seedOrder: order.slice(0, TOTAL_ROUNDS),
    roundIndex: 0,
    family: null,
    heat: START_HEAT,
    score: 0,
    usedWords: [],
    allForgedWords: [],
    roundsWon: 0,
    roundScore: 0,
    roundResult: null,
    feedback: { kind: 'info', text: 'Type your first rhyme.' },
    best: 0,
  };
}

/** Begin (or re-begin) the current round: fresh heat, fresh chain, same seed order. */
export function startRound(game) {
  game.family = RHYME_FAMILIES[game.seedOrder[game.roundIndex]];
  game.heat = START_HEAT;
  game.usedWords = [];
  game.roundScore = 0;
  game.roundResult = null;
  game.screen = SCREEN_PLAY;
  game.feedback = { kind: 'info', text: `Forge rhymes for ${game.family.seed} — ${game.family.sound}.` };
  return game;
}

/** Start a whole new game from the title screen. */
export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.allForgedWords = [];
  game.roundsWon = 0;
  return startRound(game);
}

/**
 * Judge one typed guess. Returns an event name the renderer announces: 'forged',
 * 'duplicate', 'no-rhyme' or 'round-clear'. A forged rhyme adds heat and score; a wrong or
 * repeated word cools the forge a little; reaching the target clears the round.
 */
export function submitGuess(game, rawWord) {
  const word = String(rawWord).trim().toLowerCase();
  if (game.screen !== SCREEN_PLAY || word.length === 0) return 'ignored';
  if (game.usedWords.includes(word)) {
    game.heat = Math.max(0, game.heat - WRONG_GUESS_PENALTY);
    game.feedback = { kind: 'bad', text: `${word.toUpperCase()} is already in the chain — try a fresh rhyme.` };
    return 'duplicate';
  }
  if (!isRhyme(game.family, word)) {
    game.heat = Math.max(0, game.heat - WRONG_GUESS_PENALTY);
    const near = nearestRhyme(game.family, word);
    const hint = near ? ` Did you mean ${near.toUpperCase()}?` : '';
    game.feedback = { kind: 'bad', text: `${word.toUpperCase()} does not rhyme with ${game.family.seed}.${hint}` };
    return 'no-rhyme';
  }
  const gain = heatForWord(word);
  game.usedWords.push(word);
  game.allForgedWords.push(word);
  game.heat += gain;
  game.score += gain;
  game.roundScore += gain;
  if (game.heat >= TARGET_HEAT) {
    game.heat = TARGET_HEAT;
    game.score += ROUND_CLEAR_BONUS;
    game.roundScore += ROUND_CLEAR_BONUS;
    game.roundsWon += 1;
    game.roundResult = 'clear';
    game.screen = SCREEN_ROUND;
    game.feedback = { kind: 'good', text: `${word.toUpperCase()} forged! The round is won.` };
    return 'round-clear';
  }
  game.feedback = { kind: 'good', text: `${word.toUpperCase()} rhymes! +${gain} heat.` };
  return 'forged';
}

/** Let the forge cool for `dt` seconds; a cold forge ends the round without its bonus. */
export function coolForge(game, dt) {
  if (game.screen !== SCREEN_PLAY) return 'idle';
  game.heat -= coolRateForRound(game.roundIndex) * dt;
  if (game.heat > 0) return 'cooling';
  game.heat = 0;
  game.roundResult = 'cooled';
  game.screen = SCREEN_ROUND;
  game.feedback = { kind: 'bad', text: 'The forge went cold.' };
  return 'round-cooled';
}

/** Move on after a round ends: the next round, or the end screen after the last one. */
export function advanceRound(game) {
  if (game.roundIndex + 1 >= TOTAL_ROUNDS) {
    game.screen = SCREEN_END;
    return game;
  }
  game.roundIndex += 1;
  return startRound(game);
}

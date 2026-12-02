// The renderer: it paints the forge's state into the page's DOM. One function per screen, so
// what the player sees is always a direct picture of the game state — nothing is drawn that
// the state does not hold.
import {
  SCREEN_END, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, TARGET_HEAT, TOTAL_ROUNDS,
  coolRateForRound,
} from './forge.js';

const $ = (id) => document.getElementById(id);

/** Show one screen and hide the others. */
function showScreen(name) {
  for (const screen of [SCREEN_TITLE, SCREEN_PLAY, SCREEN_ROUND, SCREEN_END]) {
    $(`screen-${screen}`).hidden = screen !== name;
  }
}

function drawTitle(game) {
  $('best-line').textContent = game.best > 0 ? `Best score so far: ${game.best}` : 'No score yet — be the first to light the forge.';
}

function drawPlay(game) {
  $('round-label').textContent = `Round ${game.roundIndex + 1} / ${TOTAL_ROUNDS}`;
  $('score-label').textContent = `Score ${game.score}`;
  $('seed-word').textContent = game.family.seed;
  $('heat-numbers').textContent = `${Math.max(0, Math.ceil(game.heat))} / ${TARGET_HEAT}`;
  $('heat-fill').style.width = `${Math.max(0, Math.min(100, (game.heat / TARGET_HEAT) * 100))}%`;
  $('cool-note').textContent = `The forge cools ${coolRateForRound(game.roundIndex).toFixed(1)} heat a second. Reach ${TARGET_HEAT} before it hits zero.`;
  const feedback = $('feedback');
  feedback.textContent = game.feedback.text;
  feedback.className = `feedback ${game.feedback.kind}`;
  const chain = $('chain');
  chain.textContent = '';
  for (const word of game.usedWords) {
    const chip = document.createElement('li');
    chip.textContent = word;
    chain.appendChild(chip);
  }
  $('chain-empty').hidden = game.usedWords.length > 0;
}

function drawRound(game) {
  $('round-label').textContent = `Round ${game.roundIndex + 1} / ${TOTAL_ROUNDS}`;
  $('score-label').textContent = `Score ${game.score}`;
  const cleared = game.roundResult === 'clear';
  $('round-title').textContent = cleared ? 'Round clear!' : 'The forge went cold.';
  $('round-summary').textContent = cleared
    ? `You stoked ${game.family.seed} to full heat. Round bonus +50.`
    : `The forge cooled before ${game.family.seed} reached full heat. No bonus this round.`;
  $('round-words').textContent = game.usedWords.length > 0
    ? `Forged this round: ${game.usedWords.map((word) => word.toUpperCase()).join(' · ')}`
    : 'No rhymes forged this round.';
  $('next-btn').textContent = game.roundIndex + 1 >= TOTAL_ROUNDS ? 'See the final tally' : 'Next round';
}

function drawEnd(game) {
  $('round-label').textContent = `Round ${TOTAL_ROUNDS} / ${TOTAL_ROUNDS}`;
  $('score-label').textContent = `Score ${game.score}`;
  $('end-score').textContent = `Final score: ${game.score}`;
  $('end-detail').textContent = game.roundsWon === TOTAL_ROUNDS
    ? `A master smith! All ${TOTAL_ROUNDS} rounds cleared.`
    : `${game.roundsWon} of ${TOTAL_ROUNDS} rounds cleared — ${game.allForgedWords.length} rhymes forged in all.`;
  $('end-words').textContent = game.allForgedWords.length > 0
    ? `Your forged chain: ${game.allForgedWords.map((word) => word.toUpperCase()).join(' · ')}`
    : 'No rhymes forged. The anvil is still warm — try again.';
}

/** Paint the whole page from the game state. */
export function drawGame(game) {
  showScreen(game.screen);
  if (game.screen === SCREEN_TITLE) drawTitle(game);
  else if (game.screen === SCREEN_PLAY) drawPlay(game);
  else if (game.screen === SCREEN_ROUND) drawRound(game);
  else drawEnd(game);
}

/** Re-trigger the feedback shake (a fresh animation needs the class removed first). */
export function shakeFeedback() {
  const feedback = $('feedback');
  feedback.classList.remove('shake');
  void feedback.offsetWidth;
  feedback.classList.add('shake');
}

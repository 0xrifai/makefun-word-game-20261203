// Boot and the one loop: input is read every frame, the forge cools in real time while a
// round is running, and the renderer paints what is there. The game moves between four
// screens: title, play, round-end and end.
//
// ?seed=N fixes the seed words. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom, seedFromPage } from './random.js';
import {
  SCREEN_END, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE,
  advanceRound, coolForge, createForgeGame, startGame, submitGuess,
} from './forge.js';
import { ACTION_AGAIN, ACTION_NEXT, ACTION_START, createInput } from './input.js';
import { drawGame, shakeFeedback } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = seedFromPage();

const game = createForgeGame(createRandom(seed));
const status = document.getElementById('status');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  const guessField = document.getElementById('guess');
  if (scene.typedWord) guessField.value = scene.typedWord.toUpperCase();
  let painted = 0;
  function paint() {
    drawGame(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(game, (word) => {
    const event = submitGuess(game, word);
    if (event === 'forged' || event === 'round-clear') {
      status.textContent = game.feedback.text;
    } else if (event === 'duplicate' || event === 'no-rhyme') {
      status.textContent = game.feedback.text;
      shakeFeedback();
    }
    if (event === 'round-clear' && game.score > game.best) {
      game.best = game.score;
      saveBest(game.best);
    }
  });
  game.best = readBest();
  let last = performance.now();

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_START && game.screen === SCREEN_TITLE) {
      startGame(game);
      input.focusGuess();
      status.textContent = `Playing. Forge rhymes for ${game.family.seed}.`;
    } else if (actions & ACTION_NEXT && game.screen === SCREEN_ROUND) {
      advanceRound(game);
      if (game.screen === SCREEN_PLAY) input.focusGuess();
      status.textContent = game.screen === SCREEN_END
        ? `Game over. Final score ${game.score}.`
        : `Round ${game.roundIndex + 1}. Forge rhymes for ${game.family.seed}.`;
    } else if (actions & ACTION_AGAIN && game.screen === SCREEN_END) {
      startGame(game);
      input.focusGuess();
      status.textContent = `Playing again. Forge rhymes for ${game.family.seed}.`;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (game.screen === SCREEN_PLAY) {
      const event = coolForge(game, dt);
      if (event === 'round-cooled') status.textContent = 'The forge went cold.';
    }
    drawGame(game);
  }

  // Leaving the tab stops the cooling clock rather than letting the forge die unseen:
  // the loop keeps running, but a hidden tab's frames are capped by MAX_FRAME.
  status.textContent = 'Rhyme Forge. Press Space or click Light the forge to start.';
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

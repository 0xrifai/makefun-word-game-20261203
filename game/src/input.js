// Input: keyboard and mouse, turned into game actions. The module owns the guess field and
// the buttons; the game loop asks it what the player did and the game answers.
import { SCREEN_END, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './forge.js';

export const ACTION_START = 1;
export const ACTION_NEXT = 2;
export const ACTION_AGAIN = 4;

/** Wire the page's controls to the game and return an object that reports actions. */
export function createInput(game, onGuess) {
  let actions = 0;
  const guessField = document.getElementById('guess');

  document.getElementById('start-btn').addEventListener('click', () => { actions |= ACTION_START; });
  document.getElementById('next-btn').addEventListener('click', () => { actions |= ACTION_NEXT; });
  document.getElementById('again-btn').addEventListener('click', () => { actions |= ACTION_AGAIN; });
  document.getElementById('forge-btn').addEventListener('click', () => forgeGuess());

  function forgeGuess() {
    if (game.screen !== SCREEN_PLAY) return;
    onGuess(guessField.value);
    guessField.value = '';
    guessField.focus();
  }

  guessField.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      // Keep this Enter from bubbling to the document handler: the guess that clears
      // a round must not also count as "continue" past the round-end screen.
      event.stopPropagation();
      forgeGuess();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === ' ' && game.screen === SCREEN_TITLE) {
      event.preventDefault();
      actions |= ACTION_START;
    } else if (event.key === 'Enter' && game.screen === SCREEN_ROUND) {
      actions |= ACTION_NEXT;
    } else if ((event.key === 'r' || event.key === 'R') && game.screen === SCREEN_END) {
      actions |= ACTION_AGAIN;
    }
  });

  return {
    /** The actions since the last call, as a bitmask (reading clears them). */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Put the keyboard in the guess field when a round starts. */
    focusGuess() {
      guessField.focus();
    },
  };
}

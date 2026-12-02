// The screenshot scenes behind ?shot=start|play|end. Each one is a state the real game
// reaches by its own rules: the title screen with its how-to-play panel, a round in progress
// with rhymes already forged and one typed in, and the end screen after all five rounds.
// The same seed always gives the same frame.
import {
  SCREEN_END, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE,
  advanceRound, startGame, submitGuess,
} from './forge.js';

/** The rhymes the play scene forges: the first two of whatever family the seed dealt, so
 * the frame is a round still in progress (heat short of the target) with a real chain. */
export function stageShot(name, game) {
  if (name === 'play') {
    startGame(game);
    const family = game.family;
    for (const rhyme of family.rhymes.slice(0, 2)) submitGuess(game, rhyme);
    game.screen = SCREEN_PLAY;
    game.feedback = { kind: 'good', text: `${game.usedWords.at(-1).toUpperCase()} rhymes! The forge is heating up.` };
    return { screen: SCREEN_PLAY, typedWord: family.rhymes[2] ?? '' };
  }
  if (name === 'end') {
    startGame(game);
    while (game.screen !== SCREEN_END) {
      if (game.screen === SCREEN_PLAY) {
        const family = game.family;
        for (const rhyme of family.rhymes) {
          if (game.screen !== SCREEN_PLAY) break;
          submitGuess(game, rhyme);
        }
        if (game.screen === SCREEN_PLAY) {
          // Out of fresh rhymes without reaching the target: let the round cool out.
          game.heat = 0;
          game.roundResult = 'cooled';
          game.screen = SCREEN_ROUND;
        }
      } else if (game.screen === SCREEN_ROUND) {
        advanceRound(game);
      }
    }
    return { screen: SCREEN_END, typedWord: '' };
  }
  game.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE, typedWord: '' };
}

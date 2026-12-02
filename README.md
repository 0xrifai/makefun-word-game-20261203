# Rhyme Forge

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/0xrifai/makefun-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/0xrifai/makefun-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)

An entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — see the [leaderboard](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard).

You are the blacksmith, and the forge runs on rhymes. Each round gives you a seed word — LIGHT, FIRE, STONE, GOLD, DREAM or STAR — and you must feed the forge words that truly rhyme with it. Every valid, unused rhyme stokes the heat; reach the target heat before the forge cools to zero. Five rounds, each hotter and faster than the last.

## How to play

1. A round opens with a **seed word** and a target heat of 100. The forge starts at 40 and cools every second.
2. Type a word that **rhymes** with the seed and press **Enter** (or click **Forge it**). A real rhyme you have not used yet adds heat — longer rhymes burn hotter.
3. A wrong word, or a rhyme already in the chain, cools the forge a little and tells you why.
4. Reach 100 heat to clear the round (+50 bonus). If the heat hits zero, the round ends cold.
5. After five rounds the forge rests and shows your final score, your rounds cleared, and every word you forged.

## Controls

- Type a word, **Enter** to forge it
- **Space** or click to light the forge from the title screen
- **Enter** to continue after a round ends
- **R** to play again from the end screen

## The wordplay twist

There is no word list to pick from and no tiles to rearrange — the rhymes live in your head. The forge only accepts words that truly rhyme with the seed, so every round is a race between your vocabulary and a cooling furnace. A familiar word (NIGHT for LIGHT) is easy heat; the long, unlikely rhyme (MILESTONE for STONE) is worth more. The game is entirely about what you can summon from your own head under pressure.

It is not a reskin of a familiar word game: there are no letter tiles, no grid, no anagrams and no guessing a hidden word. The mechanic is rhyme-as-fuel — a word game where the words themselves are the resource you burn.

## Screenshots

The three screenshots in `screenshots/` are deterministic renders of the real game (`?shot=start|play|end&seed=1`): the title screen with its how-to-play panel, a round in progress with rhymes forged and one typed in, and the end screen after all five rounds.

## Play it

No install, no network. Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

## How it is built

Plain static files under `game/`, no build step, no libraries, no network requests:

- `game/index.html` — the page and its screens (title, play, round-end, end)
- `game/src/style.css` — the smithy look: dark iron, amber heat
- `game/src/words.js` — the curated rhyme families (six seeds, sixteen rhymes each)
- `game/src/forge.js` — game state, heat, cooling, rounds and scoring
- `game/src/render.js` — paints the game state into the DOM
- `game/src/input.js` — keyboard and mouse, turned into game actions
- `game/src/random.js` — the seeded random source behind `?seed=N`
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — boot and the one game loop
- `game/src/config.js` — shared constants

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library. `screenshots/` holds three real renders of the game: the title screen with its how-to-play panel, a round in progress, and the end of a game.

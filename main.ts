// Rhyme Forge — the entry program (Node 22, standard library only). It hands the game in:
// it copies this directory's game/ and screenshots/ to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
//
// The game is plain static files a desktop browser loads offline (game/index.html and its ES
// modules, no library and no network request). The screenshots are real renders of the game in
// a browser, the first by name the cover.
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps, as the scorer reads them: the dossier text is capped at 160 KiB, at
// most 4 screenshots of at most 256 KiB each, game/ at most 993 files and directories and
// 48 MiB in all, every path under game/ at most 1,000 bytes. An entry over any of these is
// refused before the judge ever sees it, so the program stops here instead of handing in
// a dossier the gate would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: handed in game/ + screenshots/ to ${out} (dossier.json ${dossierBytes} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Second Glance: The Postcard Forgery Bureau, a make.fun entry for "Make the best spot the
// difference game". The game is game/: plain static files (index.html, style.css and ES modules
// under game/src) that run offline in a desktop browser with no build step and no network.
// Every postcard is painted in code (art/ props, scenes/ composers), and forger.js makes each
// forgery's differences: colour, missing, shape, moved, size, flipped and count edits, kept
// fair by size and occlusion checks. The hunt has a countdown, miss penalties, a streak
// multiplier, a loupe hint, an evidence ledger, a case board across districts and WebAudio sound.
//
// This program hands the entry in: it copies game/ and screenshots/ to the output folder
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json, the judge's
// view of the entry, with the kit's unchanged vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps for this bounty (RULES.txt, "The gate"). */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies the game and its screenshots into the output folder. */
function stageOutput(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(root, 'screenshots'))) cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

/** Lists the screenshots buildDossier will read, with what is wrong with each, for a readable failure. */
function screenshotProblems(): string[] {
  const dir = join(out, 'screenshots');
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  const problems: string[] = [];
  if (names.length < 3 || names.length > caps.screenshots!.max!) problems.push(`screenshots/ holds ${names.length} images (3 to 4 wanted)`);
  for (const n of names) {
    const bytes = statSync(join(dir, n)).size;
    if (bytes > caps.screenshots!.max_bytes!) problems.push(`screenshots/${n} is ${bytes} bytes (max ${caps.screenshots!.max_bytes})`);
  }
  return problems;
}

stageOutput();
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const p of screenshotProblems()) console.error(`  ${p}`);
  process.exitCode = 1;
}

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

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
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

/** Pixel size of a PNG (IHDR) or baseline/progressive JPEG (SOF marker); null when unreadable. */
function imageSize(file: string): { w: number; h: number } | null {
  const b = readFileSync(file);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1]!;
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  return null;
}

/**
 * The gate's screenshot rules (RULES.txt, "The gate": 3 to 4 images, each at most 256 KiB, its long side at most 1280
 * and its short side at least 480 pixels), checked before the dossier is built so a bad shot fails here, by name.
 */
function screenshotProblems(): string[] {
  const dir = join(out, 'screenshots');
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  const problems: string[] = [];
  if (names.length < 3 || names.length > caps.screenshots!.max!) problems.push(`screenshots/ holds ${names.length} images (3 to 4 wanted)`);
  for (const n of names) {
    const file = join(dir, n);
    const bytes = statSync(file).size;
    if (bytes > caps.screenshots!.max_bytes!) problems.push(`screenshots/${n} is ${bytes} bytes (max ${caps.screenshots!.max_bytes})`);
    const size = imageSize(file);
    if (!size) problems.push(`screenshots/${n} is not a PNG or JPEG this program can read`);
    else if (Math.max(size.w, size.h) > 1280 || Math.min(size.w, size.h) < 480) problems.push(`screenshots/${n} is ${size.w}x${size.h} (long side at most 1280, short side at least 480)`);
  }
  return problems;
}

/** Counts the files under a directory and their bytes, for the summary line. */
function tally(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const e of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue;
    files += 1;
    bytes += statSync(join(e.parentPath, e.name)).size;
  }
  return { files, bytes };
}

stageOutput();
const problems = screenshotProblems();
for (const p of problems) console.error(`main.ts: ${p}`);
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const game = tally(join(out, 'game'));
  console.log(`main.ts: Second Glance handed in: game/ ${game.files} files, ${game.bytes} bytes; dossier.json ${dossier.byteLength} bytes`);
  if (problems.length > 0) process.exitCode = 1;
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

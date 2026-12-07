// main.ts — Morning Stars vs Red Foxes, a make.fun best-soccer-game entry.
// Node 22, standard library only. It copies game/ and screenshots/ from beside
// this file into /output (or MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json
// with the vendored make.fun library. It runs twice and writes the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader reuses /output across its two runs, so this program first empties
// the output directory's entries (never the directory itself) and sets every
// directory it writes to 0755 and every file to 0644, so the second run can
// always overwrite the first one's output.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Empty a directory's entries, leaving the directory itself in place. */
function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

/** Walk a tree setting directories to 0755 and files to 0644. */
function fixPermissions(root: string): void {
  const stack = [root];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const stat = lstatSync(current);
    if (stat.isDirectory()) {
      chmodSync(current, 0o755);
      for (const entry of readdirSync(current)) stack.push(join(current, entry));
    } else if (stat.isFile()) {
      chmodSync(current, 0o644);
    }
  }
}

emptyDir(out);
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing, nothing to hand in');
  process.exit(1);
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
fixPermissions(out);

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest refuse
// an entry the scorer would refuse (too many screenshots, a screenshot over
// 256 KiB, game/ over 993 entries or 48 MiB, a game path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  chmodSync(join(out, 'dossier.json'), 0o644);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

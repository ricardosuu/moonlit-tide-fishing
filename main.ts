// Moonlit Tide Fishing — hand-in program (Node 22, standard library only).
// Copies game/ and the screenshot images beside this file into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json with the vendored make.fun library. Deterministic: the same
// repository always produces the same bytes.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  const entries = readdirSync(from, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) copyFileSync(src, dst);
  }
}

function copyScreenshots(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  if (!existsSync(from)) return;
  const names = readdirSync(from, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .filter((e) => /\.(png|jpe?g)$/i.test(e.name))
    .map((e) => e.name)
    .sort();
  for (const name of names) copyFileSync(join(from, name), join(to, name));
}

mkdirSync(out, { recursive: true });
copyTree(join(here, 'game'), join(out, 'game'));
copyScreenshots(join(here, 'screenshots'), join(out, 'screenshots'));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('Moonlit Tide Fishing handed in: game/, screenshots/, dossier.json');

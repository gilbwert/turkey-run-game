// Pardon Me! — hand-in program for turkey-run-game-01 (Node 22, stdlib only).
//
// The game itself is the static site under game/ (open game/index.html in a
// browser and play; it loads nothing from the network). This program is the
// courier: it copies game/ and screenshots/ into the output directory and
// writes dossier.json there with buildDossier from the vendored make.fun
// library, byte for byte as the gate recomputes it. Outside the grader,
// MAKEFUN_OUTPUT_DIR names the output directory:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The gate's caps, named once so the dossier options read plainly.
const DOSSIER_TEXT_CAP = 163_840;
const SCREENSHOT_MAX_COUNT = 4;
const SCREENSHOT_MAX_BYTES = 262_144;
const GAME_MAX_FILES = 993;
const GAME_MAX_BYTES = 50_331_648;
const GAME_PATH_MAX_BYTES = 1_000;

function repoRoot(): string {
  return fileURLToPath(new URL('.', import.meta.url));
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

function handIn(): void {
  const root = repoRoot();
  const out = outputDir();

  mkdirSync(out, { recursive: true });
  copyTree(join(root, 'game'), join(out, 'game'));
  copyTree(join(root, 'screenshots'), join(out, 'screenshots'));

  const dossier = buildDossier(out, {
    text_max_bytes: DOSSIER_TEXT_CAP,
    screenshots: { max: SCREENSHOT_MAX_COUNT, max_bytes: SCREENSHOT_MAX_BYTES },
    game_max_files: GAME_MAX_FILES,
    game_max_bytes: GAME_MAX_BYTES,
    game_path_max_bytes: GAME_PATH_MAX_BYTES,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
}

handIn();

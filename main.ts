// TALA & THE SUN-PRISM WORKSHOP — Deterministic Node 22 entrypoint.
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output) with
// deterministic ordering and readable permissions, then builds canonical dossier.json.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const BOUNTY_DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryDeterministically(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true, mode: 0o755 });
  const entries = readdirSync(sourceDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(sourceDir, entry.name);
    const dstPath = join(targetDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryDeterministically(srcPath, dstPath);
    } else if (entry.isFile()) {
      const data = readFileSync(srcPath);
      writeFileSync(dstPath, data, { mode: 0o644 });
    }
  }
}

function main(): void {
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
  }

  copyDirectoryDeterministically(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));

  const shotsSource = join(REPO_ROOT, 'screenshots');
  const shotsTarget = join(OUTPUT_DIR, 'screenshots');
  if (existsSync(shotsSource)) {
    copyDirectoryDeterministically(shotsSource, shotsTarget);
  } else {
    mkdirSync(shotsTarget, { recursive: true, mode: 0o755 });
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, BOUNTY_DOSSIER_CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes, { mode: 0o644 });
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`Dossier rejected (${err.limit ?? 'validation'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();

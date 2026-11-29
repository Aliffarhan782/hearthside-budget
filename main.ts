// Hearthside Budget — the hand-in program (Node 22, standard library only).
//
// The site itself is the static files under app/; this program delivers it:
// it copies app/ and screenshots/ into the output directory and writes the
// dossier the judge reads, using the kit's vendored library. Outside the
// grader, MAKEFUN_OUTPUT_DIR names the output directory instead of /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(repoDir, name);
  const to = join(outDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('app');
copyTree('screenshots');

try {
  const dossier = buildDossier(outDir, dossierCaps());
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote dossier.json (${dossier.byteLength} bytes) to ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: the dossier library refused this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

function dossierCaps(): DossierCaps {
  return {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  };
}

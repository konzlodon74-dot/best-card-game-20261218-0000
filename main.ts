// Lantern Duel entrypoint: stage game/ + screenshots/ into the output
// directory and write a deterministic dossier.json beside them.
// Node 22+, standard library only.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
for (const name of ['game', 'screenshots']) {
  cpSync(join(repoRoot, name), join(outputDir, name), {
    recursive: true,
    force: true,
  });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 262144,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 64,
  game_max_bytes: 1048576,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`dossier.json written (${dossier.length} bytes) to ${outputDir}`);

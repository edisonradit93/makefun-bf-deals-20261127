import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

mkdirSync(out, { recursive: true });

for (const dir of ['app', 'screenshots'] as const) {
  const src = join(root, dir);
  const dst = join(out, dir);
  if (!existsSync(src)) {
    throw new Error(`Missing required directory "${dir}" at ${src}`);
  }
  if (src === dst) continue;
  if (existsSync(dst)) {
    rmSync(dst, { recursive: true, force: true });
  }
  cpSync(src, dst, { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);
console.log(`Wrote ${dossierPath} (${dossier.byteLength} bytes)`);

// The Lighthouse Keeper's Last Night — make.fun entry hand-in script (Node 22+, stdlib only).
// Copies game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (default /output) and writes dossier.json
// using buildDossier from vendor/makefun-game.ts so both runs produce identical bytes.

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Competition scorer caps: text_max_bytes shapes dossier text; remaining fields enforce /output limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossierJson = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossierJson);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(formatRefusalReport(outputDir, 'game', caps, err));
  process.exitCode = 1;
}

function collectDossierRefusals(dir: string, root: 'game' | 'app', limits: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (value: number): string => value.toLocaleString('en-US');
  const getCap = (key: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (limits as unknown as Record<string, number | undefined>)[`${root}_${key}`];
  const isDir = (target: string): boolean => {
    try {
      return lstatSync(target).isDirectory();
    } catch {
      return false;
    }
  };
  const readDir = (target: string, label: string) => {
    try {
      return readdirSync(target, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const treeDir = join(dir, root);
  const maxEntries = getCap('max_files') ?? Infinity;
  const maxTreeBytes = getCap('max_bytes') ?? Infinity;
  const maxPathBytes = getCap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;

  if (!isDir(treeDir)) {
    issues.push(`dossier: ${root}/ is missing or not a directory`);
  } else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    let entryCount = 0;
    const pending = [''];
    while (pending.length > 0) {
      const rel = pending.pop()!;
      const current = rel === '' ? treeDir : join(treeDir, rel);
      const label = rel === '' ? `${root}/` : `${root}/${rel}/`;
      for (const entry of readDir(current, label)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const pathBytes = Buffer.byteLength(relPath);
        if (pathBytes > maxPathBytes) {
          longPaths.push(`dossier cap: ${root}/${relPath} is ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`);
        }
        entryCount++;
        const stats = lstatSync(join(treeDir, relPath));
        if (stats.isDirectory()) {
          directories.push(relPath);
          pending.push(relPath);
        } else if (stats.isFile()) {
          files.push({ path: relPath, bytes: stats.size });
        } else {
          issues.push(`dossier: ${root}/${relPath} is not a regular file or directory`);
        }
      }
    }
    issues.push(...longPaths.slice(0, 5));
    if (entryCount > maxEntries) {
      issues.push(`dossier cap: ${root}/ has ${fmt(entryCount)} entries (max ${fmt(maxEntries)})`);
    }
    const totalBytes = files.reduce((acc, item) => acc + item.bytes, 0);
    if (totalBytes > maxTreeBytes) {
      issues.push(`dossier cap: ${root}/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxTreeBytes)})`);
    }
    const indexFile = files.find((item) => item.path === 'index.html');
    if (directories.includes('index.html')) {
      issues.push(`dossier: ${root}/index.html is a directory`);
    } else if (!indexFile) {
      issues.push(`dossier: ${root}/index.html is missing`);
    } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: ${root}/index.html is ${fmt(indexFile.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readDir(shotsDir, 'screenshots/')
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length === 0) issues.push('dossier: screenshots/ has no image files');
    if (shots.length > maxShots) {
      issues.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)})`);
    }
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const shotPath = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: screenshots/${name} has an invalid filename`);
      }
      const bytes = lstatSync(shotPath).size;
      if (bytes > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const header = Buffer.alloc(8);
      const fd = openSync(shotPath, 'r');
      try {
        readSync(fd, header, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!header.equals(pngSig) && !(header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff)) {
        issues.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
      }
    }
  }
  return issues;
}

function formatRefusalReport(dir: string, root: 'game' | 'app', limits: DossierCaps, err: Error): string {
  let issues: string[] = [];
  try {
    issues = collectDossierRefusals(dir, root, limits);
  } catch {
    // Fall back to buildDossier's message.
  }
  if (issues.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written (${issues.length} issue${issues.length === 1 ? '' : 's'}):`,
    ...issues.map((line) => `  ${line}`),
    `(buildDossier stopped at: ${err.message})`,
  ].join('\n');
}

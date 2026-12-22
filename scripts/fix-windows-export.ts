/**
 * Works around a Next.js 16.5 static-export bug that happens on Windows only.
 *
 * The export names each prefetch file `__next.<segment path with "/" replaced by ".">.txt`, but on Windows the segment
 * path comes from `path.relative()` with backslashes, so the replacement misses them and the file is written into a
 * folder instead: `out/__next.!KG1hcmtldGluZyk/__PAGE__.txt` rather than `out/__next.!KG1hcmtldGluZyk.__PAGE__.txt`.
 * The browser then gets 404 for every prefetch (node_modules/next/dist/export/index.js, collectSegmentPaths).
 *
 * This moves such files to the name the browser asks for. It does nothing on Linux, where production is built.
 * Remove it once Next.js fixes the export.
 */
import { readdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_DIRECTORY = 'out';

async function filesUnder(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries.filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name));
}

async function fixSegmentFolder(folder: string): Promise<number> {
  const files = await filesUnder(folder);
  for (const file of files) {
    const inside = path.relative(folder, file).split(path.sep).join('.');
    await rename(file, `${folder}.${inside}`);
  }
  await rm(folder, { recursive: true });
  return files.length;
}

if (process.platform === 'win32') {
  const entries = await readdir(OUTPUT_DIRECTORY, { recursive: true, withFileTypes: true });
  const folders = entries
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('__next.'))
    .map((entry) => path.join(entry.parentPath, entry.name));

  let moved = 0;
  // Deepest first, so a nested segment folder is flattened before its parent.
  for (const folder of folders.sort((a, b) => b.length - a.length)) {
    if ((await stat(folder).catch(() => null))?.isDirectory()) moved += await fixSegmentFolder(folder);
  }
  console.log(`Windows export fix: ${moved} prefetch files renamed.`);
}

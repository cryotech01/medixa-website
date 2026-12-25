/**
 * Adds a hash-based Content-Security-Policy to every exported page (design D4, security doc 03 §9).
 *
 * Next.js puts small inline scripts on each page. A static site cannot use nonces, so after `next build` this script
 * computes the SHA-256 of each inline script on each page and inserts a <meta http-equiv="Content-Security-Policy">
 * right after <meta charset>, before any script. Only those exact scripts and the site's own files can run.
 *
 * Run by `npm run build`. Fails the build if a page cannot be processed.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { buildPolicy, inlineScriptHashes, insertPolicy, usesAnalytics, usesCaptcha } from './csp-policy';

const OUTPUT_DIRECTORY = 'out';

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
if (!apiUrl) throw new Error('NEXT_PUBLIC_API_URL is not set.');
const apiOrigin = new URL(apiUrl).origin;

// Uploaded photos: the storage server, or a local backend itself. Only the app shows them.
const filesOrigin = new URL(process.env.NEXT_PUBLIC_FILES_ORIGIN || apiUrl).origin;

const entries = await readdir(OUTPUT_DIRECTORY, { recursive: true, withFileTypes: true });
const files = entries
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => path.join(entry.parentPath, entry.name));
if (files.length === 0) throw new Error(`No HTML files in ${OUTPUT_DIRECTORY}/: run next build first.`);

for (const file of files) {
  const html = await readFile(file, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) {
    throw new Error(`${file} already has a policy: was the build output processed twice?`);
  }
  const policy = buildPolicy(inlineScriptHashes(html), apiOrigin, {
    analytics: usesAnalytics(html),
    captcha: usesCaptcha(html),
    images: /^app(\.html$|[\\/])/.test(path.relative(OUTPUT_DIRECTORY, file)) ? filesOrigin : '',
  });
  await writeFile(file, insertPolicy(html, policy), 'utf8');
}

console.log(`Content-Security-Policy added to ${files.length} pages.`);

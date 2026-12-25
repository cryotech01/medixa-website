/**
 * Regenerates src/lib/api/schema.d.ts from a running backend (design D8): `npm run api:types`. Staff endpoints are left
 * out (they belong to the admin app), and so are examples, which only make the file larger.
 *
 * The generator runs through npx because it does not accept TypeScript 6 as a neighbour yet.
 */
import { execSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const response = await fetch(`${apiUrl}/api-docs/openapi.json`);
if (!response.ok) throw new Error(`No API document at ${apiUrl}: start the backend with API_DOCS_ENABLED=true.`);
const document = (await response.json()) as { paths: Record<string, unknown> };

document.paths = Object.fromEntries(
  Object.entries(document.paths).filter(([route]) => !route.startsWith('/api/v1/admin')),
);
const text = JSON.stringify(document, (key, value: unknown) =>
  key === 'example' || key === 'examples' ? undefined : value,
);

const folder = await mkdtemp(path.join(tmpdir(), 'medixa-api-'));
try {
  const input = path.join(folder, 'openapi.json');
  await writeFile(input, text);
  execSync(`npx --yes openapi-typescript@7.13.0 "${input}" -o src/lib/api/schema.d.ts`, { stdio: 'inherit' });
} finally {
  await rm(folder, { recursive: true });
}

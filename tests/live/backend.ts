/**
 * Runs the real backend (../medixa-backend) for the live sign-in tests: an in-memory MongoDB, secrets made for this
 * run only, and emails printed to a log file, where the tests read the links. The developer's own `.env` and database
 * are never used. Started by playwright.live.config.ts.
 */
import { spawn } from 'node:child_process';
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createWriteStream, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { API_PORT, BACKEND_LOG, CAPTCHA_TOKEN, DATABASE_FILE, DATABASE_NAME, SITE_ORIGIN } from './settings';

const backend = path.resolve(process.env.MEDIXA_BACKEND_DIR ?? '../medixa-backend');
const { MongoMemoryReplSet } = createRequire(path.join(backend, 'package.json'))('mongodb-memory-server') as {
  MongoMemoryReplSet: { create(options: object): Promise<{ getUri(): string; stop(): Promise<boolean> }> };
};

const base64Json = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64');
const secret = () => randomBytes(32).toString('base64url');
const { privateKey } = generateKeyPairSync('ed25519');

// One folder, emptied at every start: Playwright stops this process by force on Windows, so nothing can clean up at the
// end, and each run used to leave about 200 MB in the temp folder.
const dbPath = path.resolve('test-results-live/mongo');
rmSync(dbPath, { recursive: true, force: true, maxRetries: 5 });
mkdirSync(dbPath, { recursive: true });

const mongo = await MongoMemoryReplSet.create({
  binary: { version: '8.2.6' },
  replSet: { count: 1, storageEngine: 'wiredTiger' },
  instanceOpts: [{ dbPath, launchTimeout: 60_000 }],
});

// For the one thing no screen of this website does: our team verifying an engineer (journeys.ts).
writeFileSync(DATABASE_FILE, mongo.getUri());

const env: NodeJS.ProcessEnv = {
  ...process.env,
  APP_ENV: 'development',
  NODE_ENV: 'development',
  PORT: String(API_PORT),
  HOST: '127.0.0.1',
  RUN_SCHEDULER: 'false',
  API_DOCS_ENABLED: 'true',
  PUBLIC_API_URL: `http://localhost:${API_PORT}`,
  WEBSITE_URL: SITE_ORIGIN,
  ADMIN_URL: 'http://localhost:3001',
  LOG_LEVEL: 'info',
  LOG_FORMAT: 'pretty',
  MONGODB_URI: mongo.getUri(),
  MONGODB_DB_NAME: DATABASE_NAME,
  JWT_KEYS: base64Json([{ kid: 'live', ...privateKey.export({ format: 'jwk' }) }]),
  JWT_ACTIVE_KID: 'live',
  COOKIE_SECURE: 'false',
  MFA_ENCRYPTION_KEYS: base64Json({ '1': randomBytes(32).toString('base64') }),
  MFA_ACTIVE_KEY_VERSION: '1',
  CURSOR_SIGNING_SECRET: secret(),
  RATE_LIMIT_KEY_SECRET: secret(),
  CAPTCHA_PROVIDER: 'test',
  CAPTCHA_TEST_TOKEN: CAPTCHA_TOKEN,
  EMAIL_DRIVER: 'console',
  EMAIL_FROM_ADDRESS: 'no-reply@example.com',
  STORAGE_DRIVER: 'local',
  // Not the developer's own uploads folder.
  STORAGE_LOCAL_DIR: path.resolve('test-results-live/uploads'),
  MALWARE_SCAN_DRIVER: 'none',
  // Every test comes from the same address, so the per-address limits would stop a run halfway.
  RATE_LIMIT_REGISTER_PER_IP: '200/1h',
  RATE_LIMIT_LOGIN_PER_IP: '500/15m',
  RATE_LIMIT_PASSWORD_RESET: '200/1h',
  RATE_LIMIT_EMAIL_RESEND: '200/1h',
  RATE_LIMIT_DEFAULT_ANONYMOUS: '1000/1m',
};

mkdirSync(path.dirname(BACKEND_LOG), { recursive: true });
const log = createWriteStream(BACKEND_LOG);

/** Asynchronous on purpose: MongoDB stops when nobody reads its output, which a blocking wait here would cause. */
function run(...args: string[]) {
  const child = spawn(process.execPath, ['--import', 'tsx', ...args], { cwd: backend, env });
  child.stdout.pipe(log, { end: false });
  child.stderr.pipe(log, { end: false });
  return child;
}

// Indexes first: building them at start-up can stall an empty database (backend README). Then what the forms offer.
for (const script of [
  ['scripts/sync-indexes.ts', '--confirm'],
  ['scripts/seed-catalog.ts'],
  ['scripts/seed-document-types.ts'],
]) {
  const [status] = (await once(run(...script), 'exit')) as [number | null];
  if (status !== 0) {
    await mongo.stop();
    throw new Error(`${script[0]} failed: see ${BACKEND_LOG}`);
  }
}

const server = run('src/server.ts');

async function stop() {
  server.kill();
  await mongo.stop();
  process.exit();
}
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
server.on('exit', () => void stop());

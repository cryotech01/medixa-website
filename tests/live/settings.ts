/** Shared by the live backend, its tests and playwright.live.config.ts. */
import path from 'node:path';

/** Set LIVE_API_PORT, and the same port in NEXT_PUBLIC_API_URL for the build, when port 4000 is taken. */
export const API_PORT = Number(process.env.LIVE_API_PORT ?? 4000);
export const SITE_ORIGIN = 'http://localhost:4173';
export const CAPTCHA_TOKEN = 'dev-captcha-ok';
export const BACKEND_LOG = path.resolve('test-results-live/backend.log');
/** The address of the test database of this run. */
export const DATABASE_FILE = 'test-results-live/mongo-uri.txt';
export const DATABASE_NAME = 'medixa_website_live';

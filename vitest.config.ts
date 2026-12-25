import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Fixed settings, whatever CI or this computer sets. CI's captcha test value, for one, is refused for this API address.
    env: {
      NEXT_PUBLIC_SITE_URL: 'https://dotmedixa.com',
      NEXT_PUBLIC_API_URL: 'https://api.dotmedixa.com',
      NEXT_PUBLIC_CF_ANALYTICS_TOKEN: '',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '',
      NEXT_PUBLIC_CAPTCHA_TEST_TOKEN: '',
    },
  },
});

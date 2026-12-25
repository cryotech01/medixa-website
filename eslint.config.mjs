import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Configuration is read only through src/config.ts (CLAUDE.md rule 6).
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message: 'Read configuration through src/config.ts.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/lib/forms/zod.ts'],
    rules: { 'no-restricted-imports': ['error', { name: 'zod', message: 'Import z from @/lib/forms/zod.' }] },
  },
  {
    files: ['src/config.ts', 'scripts/**/*.ts', '*.config.ts', '*.config.mjs', 'tests/**/*.ts'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    ignores: [
      '.next/**',
      'out/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'test-results-live/**',
      'src/lib/api/schema.d.ts',
      '.lighthouseci/**',
      'next-env.d.ts',
      'DOTMEDIXA_Logo_Package/**',
    ],
  },
];

export default config;

/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig loads astro.config.ts so tests resolve modules like Astro does.
// https://docs.astro.build/en/guides/testing/
export default getViteConfig({
  test: {
    // Unit tests only. Playwright owns tests/e2e (*.spec.ts).
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Coverage is measured on the domain layer only (RNF-07).
      include: ['src/domain/**/*.ts'],
      exclude: ['src/domain/**/*.test.ts'],
      thresholds: {
        'src/domain/**/*.ts': {
          lines: 90,
          functions: 90,
          branches: 90,
          statements: 90,
        },
      },
    },
  },
});

import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist/',
    '.astro/',
    'coverage/',
    'test-results/',
    'playwright-report/',
    'blob-report/',
    '.lighthouseci/',
    '.wrangler/',
  ]),

  // Base JavaScript and TypeScript rules (strict: no any, no unnecessary !).
  js.configs.recommended,
  tseslint.configs.strict,

  // .astro files, including accessibility rules for their markup.
  astro.configs['flat/recommended'],
  astro.configs['flat/jsx-a11y-strict'],

  // Preact islands (.tsx): accessibility rules for JSX.
  {
    files: ['**/*.tsx'],
    ...jsxA11y.flatConfigs.strict,
  },
  {
    files: ['**/*.tsx'],
    rules: {
      // A choice's name can sit in label > span > span (the quote form).
      'jsx-a11y/label-has-associated-control': ['error', { depth: 3 }],
    },
  },

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
]);

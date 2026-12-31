// What is checked and why (D51 of Musa). A warning is an error: it fails the CI.
// A rule only changes here, with its reason; a single exception carries it on its line: `-- reason`.
import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import angular from 'angular-eslint';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist', '.angular', 'test-results', 'playwright-report', 'out-tsc']),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.recommendedTypeChecked, angular.configs.tsRecommended],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.spec.json', './tsconfig.e2e.json'],
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      // Every form is a Signal Form (D53): the classic ones don't come back.
      'no-restricted-imports': ['error', { paths: [{ name: '@angular/forms', message: 'Use @angular/forms/signals (D53).' }] }]
    }
  },
  {
    files: ['src/app/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility]
  },
  {
    files: ['**/*.mjs', 'src/**/*.js'],
    extends: [eslint.configs.recommended],
    languageOptions: { globals: { console: 'readonly', process: 'readonly', window: 'readonly', document: 'readonly', localStorage: 'readonly' } }
  }
);

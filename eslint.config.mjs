import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import hooks from 'eslint-plugin-react-hooks';

export default defineConfig([
  globalIgnores(['.next/**', '.npm-cache/**', 'evidence/**', 'test-results/**', 'playwright-report/**']),
  { files: ['**/*.js', '**/*.mjs', '**/*.jsx'], ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly', Request: 'readonly', Response: 'readonly', FormData: 'readonly', Buffer: 'readonly', TextEncoder: 'readonly', TextDecoder: 'readonly', fetch: 'readonly', globalThis: 'readonly', document: 'readonly', innerWidth: 'readonly', localStorage: 'readonly', getComputedStyle: 'readonly', matchMedia: 'readonly' } },
  },
  { files: ['src/**/*.jsx'], plugins: { '@next/next': next, 'react-hooks': hooks }, rules: {
    ...next.configs.recommended.rules, ...next.configs['core-web-vitals'].rules, ...hooks.configs.recommended.rules,
  } },
  { files: ['src/**/*.js', 'src/**/*.jsx'], rules: {
    'no-restricted-imports': ['error', { patterns: [{ group: ['@/lib/db/migrate*'], message: 'Migration execution belongs to CLI and tests only.' }] }],
  } },
]);

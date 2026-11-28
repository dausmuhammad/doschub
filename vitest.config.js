import { defineConfig } from 'vitest/config';
import { loadEnvFile } from 'node:process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

if (existsSync('.env.local')) loadEnvFile('.env.local');
export default defineConfig({
  // Match server-only's react-server export in the Node test environment.
  resolve: { alias: {
    'server-only': fileURLToPath(new URL('./node_modules/server-only/empty.js', import.meta.url)),
    '@': fileURLToPath(new URL('./src', import.meta.url)),
  } },
  test: {
    environment: 'node', maxWorkers: 2, include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'], testTimeout: 20000, hookTimeout: 20000,
    coverage: { provider: 'v8', reportsDirectory: process.env.COVERAGE_DIRECTORY || 'coverage', include: ['src/lib/**/*.js', 'src/modules/**/*.js', 'src/app/api/**/*.js'], exclude: ['src/lib/auth/page-access.js'], reporter: ['text', 'json-summary'], thresholds: { lines: 75, statements: 75, functions: 75, branches: 75 } },
  },
});

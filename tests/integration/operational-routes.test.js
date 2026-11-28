import { beforeAll, afterAll, expect, it } from 'vitest';
import { GET as health } from '../../src/app/api/health/route.js';
import { GET as ready } from '../../src/app/api/ready/route.js';
import { loadMigrations, migrate } from '../../src/lib/db/migrate.js';
import { isolatedDatabase } from '../helpers/database.js';

let database;
const originalUrl = process.env.DATABASE_URL;
async function resetPool() {
  await globalThis.docshubPool?.end();
  delete globalThis.docshubPool;
}
beforeAll(async () => { database = await isolatedDatabase(); });
afterAll(async () => {
  await resetPool();
  process.env.DATABASE_URL = originalUrl;
  await database?.close();
});

it('provides process liveness without exposing configuration', async () => {
  const response = health();
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({ data: { status: 'ok' } });
});

it('rejects missing configuration, pending migrations and checksum drift, then reports readiness on the real runtime connection', async () => {
  delete process.env.DATABASE_URL;
  let response = await ready();
  expect(response.status).toBe(503);
  let body = await response.json();
  expect(body.error.request_id).toBe(response.headers.get('x-request-id'));
  expect(body.error.message).toBe('Service unavailable.');

  const runtimeUrl = new URL(originalUrl);
  runtimeUrl.pathname = database.url.pathname;
  process.env.DATABASE_URL = runtimeUrl.href;
  response = await ready();
  expect(response.status).toBe(503);
  await migrate(database.pool, await loadMigrations());
  response = await ready();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ data: { status: 'ready' } });

  await database.pool.query('UPDATE public.schema_migrations SET checksum = $1', ['0'.repeat(64)]);
  response = await ready();
  expect(response.status).toBe(503);
  expect(response.headers.get('cache-control')).toBe('no-store');
  body = await response.json();
  expect(body.error.code).toBe('NOT_READY');
  expect(JSON.stringify(body)).not.toMatch(/postgres|checksum|password|stack/i);
});

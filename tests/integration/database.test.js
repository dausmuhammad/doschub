import { beforeAll, afterAll, expect, it } from 'vitest';
import { isolatedDatabase } from '../helpers/database.js';
import { transaction } from '../../src/lib/db/transaction.js';
import { createPool } from '../../src/lib/db/pool.js';
import { loadMigrations, migrate } from '../../src/lib/db/migrate.js';

let database;
beforeAll(async () => { database = await isolatedDatabase(); });
afterAll(async () => { await database?.close(); });

it('uses parameters, commits and rolls back on one connection', async () => {
  await database.pool.query('CREATE TABLE transaction_probe (value text NOT NULL)');
  const payload = "'); DROP TABLE transaction_probe; --";
  await transaction(database.pool, async (client) => {
    await client.query('INSERT INTO transaction_probe VALUES ($1)', [payload]);
  });
  await expect(transaction(database.pool, async (client) => {
    await client.query('INSERT INTO transaction_probe VALUES ($1)', ['rolled-back']);
    throw new Error('Synthetic fault');
  })).rejects.toThrow('Synthetic fault');
  expect((await database.pool.query('SELECT value FROM transaction_probe')).rows).toEqual([{ value: payload }]);
  expect(database.pool.totalCount).toBe(database.pool.idleCount);
});

it('denies runtime DDL and ledger changes while allowing readiness reads', async () => {
  await migrate(database.pool, await loadMigrations());
  const runtimeUrl = new URL(process.env.DATABASE_URL);
  runtimeUrl.pathname = database.url.pathname;
  const runtime = createPool(runtimeUrl.href);
  try {
    expect((await runtime.query('SELECT id FROM public.schema_migrations')).rowCount).toBe((await loadMigrations()).length);
    await expect(runtime.query('CREATE TABLE public.forbidden_probe (id int)')).rejects.toMatchObject({ code: '42501' });
    await expect(runtime.query('DELETE FROM public.schema_migrations')).rejects.toMatchObject({ code: '42501' });
  } finally { await runtime.end(); }
});

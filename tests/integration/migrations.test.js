import { beforeEach, afterEach, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { isolatedDatabase } from '../helpers/database.js';
import { loadMigrations, migrate } from '../../src/lib/db/migrate.js';
import { checkReadiness } from '../../src/lib/db/readiness.js';

let database;
let migrations;
function fixture(id, sql) { return { id, sql, checksum: createHash('sha256').update(sql).digest('hex') }; }
beforeEach(async () => { database = await isolatedDatabase(); migrations = await loadMigrations(); });
afterEach(async () => { await database?.close(); });

it('installs fresh, serializes concurrent runners and repeats safely', async () => {
  await expect(checkReadiness(database.pool)).rejects.toThrow();
  const results = await Promise.all([migrate(database.pool, migrations), migrate(database.pool, migrations)]);
  expect(results.map((result) => result.length).sort()).toEqual([0, migrations.length]);
  await expect(migrate(database.pool, migrations)).resolves.toEqual([]);
  await expect(checkReadiness(database.pool)).resolves.toBeUndefined();
});

it('upgrades an existing ledger and rejects changed or missing history', async () => {
  await migrate(database.pool, migrations);
  const next = fixture('9998_test_probe.sql', 'CREATE TABLE public.upgrade_probe (id integer PRIMARY KEY);');
  await expect(migrate(database.pool, [...migrations, next])).resolves.toEqual([next.id]);
  await expect(migrate(database.pool, migrations)).rejects.toThrow('history or checksum');
  await expect(migrate(database.pool, [{ ...migrations[0], checksum: '0'.repeat(64) }, ...migrations.slice(1), next])).rejects.toThrow('history or checksum');
  expect((await database.pool.query('SELECT count(*)::int AS count FROM public.schema_migrations')).rows[0].count).toBe(migrations.length + 1);
});

it('rolls back fresh and upgrade failures without partial DDL or ledger writes', async () => {
  const failure = fixture('9999_test_failure.sql', 'CREATE TABLE public.partial_probe (id int); SELECT * FROM public.deliberately_missing;');
  await expect(migrate(database.pool, [...migrations, failure])).rejects.toThrow();
  expect((await database.pool.query("SELECT to_regclass('public.schema_migrations') AS ledger, to_regclass('public.partial_probe') AS partial")).rows[0]).toEqual({ ledger: null, partial: null });
  await migrate(database.pool, migrations);
  await expect(migrate(database.pool, [...migrations, failure])).rejects.toThrow();
  expect((await database.pool.query('SELECT count(*)::int AS count FROM public.schema_migrations')).rows[0].count).toBe(migrations.length);
  expect((await database.pool.query("SELECT to_regclass('public.partial_probe') AS partial")).rows[0].partial).toBeNull();
});

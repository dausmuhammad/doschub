import 'server-only';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { transaction } from './transaction.js';

export async function loadMigrations(directory = resolve('migrations')) {
  const names = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
  if (!names.length || names.some((name) => !/^\d{4}_[a-z0-9_]+\.sql$/.test(name))) throw new Error('Invalid migration inventory.');
  if (new Set(names.map((name) => name.slice(0, 4))).size !== names.length) throw new Error('Duplicate migration number.');
  return Promise.all(names.map(async (id) => {
    const sql = await readFile(resolve(directory, id), 'utf8');
    return { id, sql, checksum: createHash('sha256').update(sql).digest('hex') };
  }));
}

export async function migrationHistory(client, migrations) {
  const { rows: [{ ledger }] } = await client.query("SELECT to_regclass('public.schema_migrations') AS ledger");
  if (!ledger) return [];
  const { rows } = await client.query('SELECT id, checksum FROM public.schema_migrations ORDER BY id');
  if (rows.some((row, index) => row.id !== migrations[index]?.id || row.checksum !== migrations[index]?.checksum)) {
    throw new Error('Migration history or checksum mismatch.');
  }
  return rows;
}

export async function migrate(pool, migrations) {
  return transaction(pool, async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(104215, 0)");
    const history = await migrationHistory(client, migrations);
    const applied = [];
    for (const migration of migrations.slice(history.length)) {
      await client.query(migration.sql);
      await client.query('INSERT INTO public.schema_migrations (id, checksum) VALUES ($1, $2)', [migration.id, migration.checksum]);
      applied.push(migration.id);
    }
    return applied;
  });
}

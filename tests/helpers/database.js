import { randomUUID } from 'node:crypto';
import { createPool } from '../../src/lib/db/pool.js';
import { readDatabaseUrl } from '../../src/lib/env.js';
import { setTimeout as delay } from 'node:timers/promises';

export async function isolatedDatabase() {
  const source = readDatabaseUrl('TEST_DATABASE_URL');
  if (!new URL(source).pathname.endsWith('_test')) throw new Error('TEST_DATABASE_URL must target a database ending in _test.');
  const name = `docshub_p00_test_${randomUUID().replaceAll('-', '')}`;
  if (!/^docshub_p00_test_[a-f0-9]{32}$/.test(name)) throw new Error('Unsafe test database name.');
  const admin = createPool(source);
  try { await admin.query(`CREATE DATABASE "${name}"`); } catch (error) { await admin.end(); throw error; }
  const url = new URL(source);
  url.pathname = `/${name}`;
  const pool = createPool(url.href);
  return { pool, url, async close() {
    await pool.end();
    try {
      // Pool sockets can close before PostgreSQL removes the corresponding backend.
      // Wait for our own connections; never request permission to kill another role.
      for (let attempt = 0; attempt < 30; attempt++) {
        try { await admin.query(`DROP DATABASE "${name}"`); break; }
        catch (error) { if (error.code !== '55006' || attempt === 29) throw error; await delay(100); }
      }
    } finally { await admin.end(); }
  } };
}

import { createPool } from '../src/lib/db/pool.js';
import { readDatabaseUrl } from '../src/lib/env.js';
import { loadMigrations, migrate } from '../src/lib/db/migrate.js';

let pool;
try {
  pool = createPool(readDatabaseUrl('MIGRATION_DATABASE_URL'));
  const applied = await migrate(pool, await loadMigrations());
  console.log(JSON.stringify({ status: 'ok', applied }));
} catch {
  console.error('Migration failed. Check database access and migration history.');
  process.exitCode = 1;
} finally { await pool?.end(); }

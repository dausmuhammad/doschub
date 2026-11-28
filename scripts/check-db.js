import { getPool } from '../src/lib/db/pool.js';
import { checkReadiness } from '../src/lib/db/readiness.js';

let pool;
try {
  pool = getPool();
  await checkReadiness(pool);
  console.log('Database is ready.');
} catch {
  console.error('Database is not ready.');
  process.exitCode = 1;
} finally { await pool?.end(); }

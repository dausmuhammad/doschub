import 'server-only';
import pg from 'pg';
import { readEnv } from '../env.js';
import { logger } from '../logger.js';

export function createPool(connectionString) {
  const pool = new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 3000, idleTimeoutMillis: 10000, statement_timeout: 5000 });
  pool.on('error', () => logger.error({ code: 'DB_POOL_ERROR' }, 'Database pool connection failed.'));
  return pool;
}

const globalDatabase = globalThis;
export function getPool() {
  if (!globalDatabase.docshubPool) globalDatabase.docshubPool = createPool(readEnv().DATABASE_URL);
  return globalDatabase.docshubPool;
}

import 'server-only';
import { loadMigrations, migrationHistory } from './migrate.js';

export async function checkReadiness(pool) {
  const migrations = await loadMigrations();
  const history = await migrationHistory(pool, migrations);
  if (history.length !== migrations.length) throw new Error('Database migrations pending.');
}

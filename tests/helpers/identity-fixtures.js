import { randomUUID } from 'node:crypto';
import { createPool } from '../../src/lib/db/pool.js';
import { loadMigrations, migrate } from '../../src/lib/db/migrate.js';
import { isolatedDatabase } from './database.js';
import { bootstrapAdmin, createAccount } from '../../src/modules/identity/service/accounts.js';
import { login, changePassword } from '../../src/modules/identity/service/authentication.js';
import { tokenHash } from '../../src/lib/security/tokens.js';

// Synthetic fixtures only; never provisioned into the installation database.
import { ADMIN_EMAIL, ADMIN_PASSWORD, MEMBER_PASSWORD } from './identity-data.js';
export { ADMIN_EMAIL, ADMIN_PASSWORD, MEMBER_PASSWORD } from './identity-data.js';
export const requestId = () => randomUUID();
export async function identityFixture({ seed = true } = {}) {
  const database = await isolatedDatabase();
  await migrate(database.pool, await loadMigrations());
  const runtimeUrl = new URL(process.env.DATABASE_URL);
  runtimeUrl.pathname = database.url.pathname;
  const runtime = createPool(runtimeUrl.href);
  const fixture = { database, runtime, runtimeUrl,
    async close() { await runtime.end(); await database.close(); },
    async signIn(email = ADMIN_EMAIL, password = ADMIN_PASSWORD) {
      const result = await login(runtime, { email, password }, null, requestId());
      return { ...result, hash: tokenHash(result.token) };
    },
  };
  if (seed) {
    fixture.adminUser = await bootstrapAdmin(runtime, { email: ADMIN_EMAIL, display_name: 'Synthetic administrator', password: ADMIN_PASSWORD }, requestId());
    fixture.admin = await fixture.signIn();
  }
  return fixture;
}
export async function memberFixture(fixture, email = 'member@phase02.invalid') {
  const created = await createAccount(fixture.runtime, fixture.admin.hash, { email, display_name: 'Synthetic member' }, requestId());
  const temporary = await fixture.signIn(email, created.temporary_password);
  const changed = await changePassword(fixture.runtime, temporary.hash, { current_password: created.temporary_password, new_password: MEMBER_PASSWORD }, requestId());
  return { ...changed, hash: tokenHash(changed.token), email, password: MEMBER_PASSWORD, id: created.user.id };
}

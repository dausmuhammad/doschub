import 'server-only';
import { transaction } from '../../../lib/db/transaction.js';
import { fail } from '../../../lib/http/errors.js';
import { can } from '../domain/permission-policy.js';
import { contextByHash } from '../repository/sessions.js';

export function authorize(context, permission, resource = {}) {
  if (!context) fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  if (!can(context, permission, resource)) fail(403, 'FORBIDDEN', 'This action is not permitted.');
}
export function requireFullSession(context) {
  if (!context) fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  if (context.user.must_change_password) fail(403, 'PASSWORD_CHANGE_REQUIRED', 'Change your temporary password to continue.');
}
export async function identityTransaction(pool, work) {
  return transaction(pool, async db => {
    await db.query('SELECT pg_advisory_xact_lock(104215,2)');
    return work(db);
  });
}
export async function currentActor(db, hash, permission, own = false, allowTemporary = false) {
  const context = await contextByHash(db, hash);
  if (!allowTemporary) requireFullSession(context);
  authorize(context, permission, own ? { ownerId: context?.user.id } : {});
  return context;
}

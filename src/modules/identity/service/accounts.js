import 'server-only';
import { z } from 'zod';
import { fail } from '../../../lib/http/errors.js';
import { validate } from '../../../lib/http/response.js';
import { hashPassword } from '../../../lib/security/passwords.js';
import { newToken } from '../../../lib/security/tokens.js';
import { validPassword } from '../domain/password-policy.js';
import { createAccountSchema, updateAccountSchema, listAccountsSchema, uuid } from '../validation/schemas.js';
import { accountById, insertAccount, publicAccount, listAccounts as queryAccounts } from '../repository/accounts.js';
import { assignMember, roleCatalog, isAdmin, activeAdminCount } from '../repository/roles.js';
import { revokeAll } from '../repository/sessions.js';
import { currentActor, identityTransaction } from './authorization.js';
import { audit } from '../../audit/service/events.js';
import { assertNotActiveOwner } from '../../workspace/service/members.js';

export async function bootstrapAdmin(pool, input, requestId) {
  const basic = validate(createAccountSchema, { email: input.email, display_name: input.display_name });
  const password = validate(z.string().refine(validPassword), input.password);
  const hash = await hashPassword(password);
  return identityTransaction(pool, async db => {
    const exists = (await db.query(`SELECT EXISTS(SELECT 1 FROM public.user_global_roles g JOIN public.roles r ON g.role_id=r.id WHERE r.key='platform_admin') AS value`)).rows[0].value;
    if (exists) fail(409, 'BOOTSTRAP_COMPLETE', 'An administrator has already been provisioned.');
    const user = await insertAccount(db, { ...basic, hash, temporary: false });
    await assignMember(db, user.id, true);
    await audit(db, { actorId: user.id, action: 'account.bootstrap', resourceType: 'user', resourceId: user.id, requestId });
    return publicAccount(user);
  });
}
export async function createAccount(pool, actorHash, input, requestId) {
  const fields = validate(createAccountSchema, input);
  // Permission is checked before spending memory on password hashing, then under the write guard.
  await currentActor(pool, actorHash, 'users.create');
  const temporary = newToken();
  const hash = await hashPassword(temporary);
  return identityTransaction(pool, async db => {
    const actor = await currentActor(db, actorHash, 'users.create');
    const user = await insertAccount(db, { ...fields, hash, temporary: true });
    await assignMember(db, user.id);
    await audit(db, { actorId: actor.user.id, action: 'account.created', resourceType: 'user', resourceId: user.id, requestId });
    return { user: publicAccount(user), temporary_password: temporary };
  });
}
export async function listAccounts(pool, actorHash, input) {
  return identityTransaction(pool, async db => {
    await currentActor(db, actorHash, 'users.read');
    return queryAccounts(db, validate(listAccountsSchema, input));
  });
}
export async function listRoles(pool, actorHash) {
  return identityTransaction(pool, async db => {
    await currentActor(db, actorHash, 'roles.read');
    return roleCatalog(db);
  });
}
export async function updateAccount(pool, actorHash, targetId, input, requestId) {
  const id = validate(uuid, targetId);
  const fields = validate(updateAccountSchema, input);
  const permission = fields.action === 'reset_password' ? 'users.reset' : fields.action === 'set_global_roles' ? 'roles.assign' : 'users.update';
  const initial = await currentActor(pool, actorHash, permission);
  if (fields.action === 'reset_password' && initial.user.id === id) fail(422, 'SELF_RESET_NOT_ALLOWED', 'Use your account password change instead.');
  const temporary = fields.action === 'reset_password' ? newToken() : null;
  const nextHash = temporary ? await hashPassword(temporary) : null;
  return identityTransaction(pool, async db => {
    const actor = await currentActor(db, actorHash, permission);
    const target = await accountById(db, id);
    if (!target) fail(404, 'NOT_FOUND', 'Account not found.');
    let revoke;
    let metadata = {};
    if (fields.action === 'set_global_roles') {
      const roles = (await roleCatalog(db)).filter(role => fields.role_ids.includes(role.id));
      if (roles.length !== fields.role_ids.length || roles.some(role => role.scope !== 'global')) fail(422, 'INVALID_ROLE_SCOPE', 'Only global roles may be assigned here.');
      if (target.active && await isAdmin(db, id) && !roles.some(role => role.key === 'platform_admin') && await activeAdminCount(db) <= 1) fail(409, 'LAST_ADMIN', 'At least one active administrator is required.');
      await db.query('DELETE FROM public.user_global_roles WHERE user_id=$1', [id]);
      await db.query('INSERT INTO public.user_global_roles (user_id,role_id) SELECT $1,unnest($2::uuid[])', [id, fields.role_ids]);
      await db.query('UPDATE public.users SET auth_version=auth_version+1,updated_at=now() WHERE id=$1', [id]);
      metadata = { roles: roles.map(role => role.key) }; revoke = true;
    } else if (fields.action === 'activate' || fields.action === 'deactivate') {
      const active = fields.action === 'activate';
      if (!active && target.active && await isAdmin(db, id) && await activeAdminCount(db) <= 1) fail(409, 'LAST_ADMIN', 'At least one active administrator is required.');
      if (!active) await assertNotActiveOwner(db, id);
      await db.query('UPDATE public.users SET active=$2,auth_version=auth_version+1,updated_at=now() WHERE id=$1', [id, active]); revoke = true;
    } else if (fields.action === 'reset_password') {
      await db.query(`UPDATE public.users SET password_hash=$2,auth_version=auth_version+1,must_change_password=true,temporary_password_expires_at=now()+interval '24 hours',updated_at=now() WHERE id=$1`, [id, nextHash]); revoke = true;
    } else {
      revoke = fields.email !== target.normalized_email;
      await db.query('UPDATE public.users SET normalized_email=$2,display_name=$3,auth_version=auth_version+CASE WHEN $4 THEN 1 ELSE 0 END,updated_at=now() WHERE id=$1', [id, fields.email, fields.display_name, revoke]);
      metadata = { changed_fields: ['display_name', ...(revoke ? ['email'] : [])] };
    }
    if (revoke) await revokeAll(db, id);
    await audit(db, { actorId: actor.user.id, action: `account.${fields.action}`, resourceType: 'user', resourceId: id, requestId, metadata });
    return { user: publicAccount(await accountById(db, id)), ...(temporary ? { temporary_password: temporary } : {}), current_session_revoked: revoke && actor.user.id === id };
  });
}

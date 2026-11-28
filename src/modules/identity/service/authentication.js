import 'server-only';
import { AppError, fail } from '../../../lib/http/errors.js';
import { validate } from '../../../lib/http/response.js';
import { hashPassword, verifyPassword } from '../../../lib/security/passwords.js';
import { newToken, tokenHash } from '../../../lib/security/tokens.js';
import { transaction } from '../../../lib/db/transaction.js';
import { loginSchema, passwordSchema } from '../validation/schemas.js';
import { accountByEmail, accountById } from '../repository/accounts.js';
import { claimAttempt, clearAttempts } from '../repository/login-attempts.js';
import { contextByHash, insertSession, revokeAll } from '../repository/sessions.js';
import { identityTransaction, currentActor } from './authorization.js';
import { audit } from '../../audit/service/events.js';

export async function login(pool, input, previousHash, requestId) {
  const { email, password } = validate(loginSchema, input);
  const retry = await transaction(pool, db => claimAttempt(db, email));
  if (retry) throw new AppError(429, 'RATE_LIMITED', 'Too many attempts. Try again later.', retry);
  const candidate = await accountByEmail(pool, email);
  const verified = await verifyPassword(candidate?.password_hash, password);
  const result = await identityTransaction(pool, async db => {
    const current = candidate ? await accountById(db, candidate.id) : null;
    if (!verified || !current?.active || current.password_hash !== candidate.password_hash || current.auth_version !== candidate.auth_version || (current.must_change_password && !current.temporary_valid)) {
      await audit(db, { action: 'session.login_failed', resourceType: 'authentication', requestId, metadata: { result: 'denied' } });
      return null;
    }
    if (previousHash) await db.query('UPDATE public.sessions SET revoked_at=COALESCE(revoked_at,now()) WHERE token_hash=$1', [previousHash]);
    const token = newToken();
    const session = await insertSession(db, current, tokenHash(token));
    await clearAttempts(db, email);
    await audit(db, { actorId: current.id, action: 'session.login', resourceType: 'session', resourceId: session.id, requestId, metadata: { result: 'success' } });
    return { token, context: await contextByHash(db, tokenHash(token)) };
  });
  if (!result) fail(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  return result;
}

export async function changePassword(pool, hash, input, requestId) {
  const { current_password, new_password } = validate(passwordSchema, input);
  const initial = await currentActor(pool, hash, 'account.password.change', true, true);
  const previous = await accountById(pool, initial.user.id);
  if (!await verifyPassword(previous.password_hash, current_password)) fail(422, 'CURRENT_PASSWORD_INVALID', 'Current password is incorrect.');
  if (await verifyPassword(previous.password_hash, new_password)) fail(422, 'PASSWORD_UNCHANGED', 'Choose a different password.');
  const nextHash = await hashPassword(new_password);
  return identityTransaction(pool, async db => {
    const context = await currentActor(db, hash, 'account.password.change', true, true);
    const current = await accountById(db, context.user.id);
    if (current.password_hash !== previous.password_hash) fail(409, 'ACCOUNT_CHANGED', 'Account changed. Sign in again.');
    const user = (await db.query(`UPDATE public.users SET password_hash=$2,auth_version=auth_version+1,must_change_password=false,temporary_password_expires_at=NULL,updated_at=now() WHERE id=$1 RETURNING *`, [current.id, nextHash])).rows[0];
    await revokeAll(db, user.id);
    const token = newToken();
    await insertSession(db, user, tokenHash(token));
    await audit(db, { actorId: user.id, action: 'account.password_changed', resourceType: 'user', resourceId: user.id, requestId });
    return { token, context: await contextByHash(db, tokenHash(token)) };
  });
}

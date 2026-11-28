import 'server-only';
import { fail } from '../../../lib/http/errors.js';
import { validate } from '../../../lib/http/response.js';
import { currentActor, identityTransaction } from './authorization.js';
import { contextByHash, ownSessions } from '../repository/sessions.js';
import { audit } from '../../audit/service/events.js';
import { uuid } from '../validation/schemas.js';

export const findContext = (pool, hash) => contextByHash(pool, hash);
export async function logout(pool, hash, requestId) {
  return identityTransaction(pool, async db => {
    const context = await contextByHash(db, hash);
    if (!context) fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
    await db.query('UPDATE public.sessions SET revoked_at=now() WHERE id=$1', [context.session.id]);
    await audit(db, { actorId: context.user.id, action: 'session.logout', resourceType: 'session', resourceId: context.session.id, requestId });
  });
}
export async function listSessions(pool, hash) {
  const context = await currentActor(pool, hash, 'session.read', true);
  return (await ownSessions(pool, context.user.id)).map(row => ({ ...row, current: row.id === context.session.id }));
}
export async function revokeSession(pool, hash, id, requestId) {
  id = validate(uuid, id);
  return identityTransaction(pool, async db => {
    const context = await currentActor(db, hash, 'session.revoke', true);
    const result = await db.query('UPDATE public.sessions SET revoked_at=COALESCE(revoked_at,now()) WHERE id=$1 AND user_id=$2 RETURNING id', [id, context.user.id]);
    if (!result.rowCount) fail(404, 'NOT_FOUND', 'Session not found.');
    await audit(db, { actorId: context.user.id, action: 'session.revoked', resourceType: 'session', resourceId: id, requestId });
    return { current: id === context.session.id };
  });
}

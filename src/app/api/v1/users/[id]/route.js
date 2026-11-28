import { apiRoute } from '@/lib/http/route-handler.js';
import { updateAccount } from '@/modules/identity/service/accounts.js';
import { clearSessionCookie } from '@/lib/security/tokens.js';

export const dynamic = 'force-dynamic';
export const PATCH = apiRoute(async ({ pool, hash, params, body, requestId }) => {
  const data = await updateAccount(pool, hash, params.id, body, requestId);
  return { data, ...(data.current_session_revoked ? { cookie: clearSessionCookie() } : {}) };
});

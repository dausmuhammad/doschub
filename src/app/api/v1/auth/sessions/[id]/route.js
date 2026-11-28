import { apiRoute } from '@/lib/http/route-handler.js';
import { validate } from '@/lib/http/response.js';
import { emptySchema } from '@/modules/identity/validation/schemas.js';
import { revokeSession } from '@/modules/identity/service/session.js';
import { clearSessionCookie } from '@/lib/security/tokens.js';

export const dynamic = 'force-dynamic';
export const DELETE = apiRoute(async ({ pool, hash, body, params, requestId }) => {
  validate(emptySchema, body);
  const result = await revokeSession(pool, hash, params.id, requestId);
  return { status: 204, ...(result.current ? { cookie: clearSessionCookie() } : {}) };
});

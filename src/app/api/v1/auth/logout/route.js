import { apiRoute } from '@/lib/http/route-handler.js';
import { validate } from '@/lib/http/response.js';
import { emptySchema } from '@/modules/identity/validation/schemas.js';
import { logout } from '@/modules/identity/service/session.js';
import { clearSessionCookie } from '@/lib/security/tokens.js';

export const dynamic = 'force-dynamic';
export const POST = apiRoute(async ({ pool, hash, body, requestId }) => {
  validate(emptySchema, body); await logout(pool, hash, requestId);
  return { status: 204, cookie: clearSessionCookie() };
}, { allowTemporary: true });

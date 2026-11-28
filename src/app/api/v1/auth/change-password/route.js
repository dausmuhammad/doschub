import { apiRoute } from '@/lib/http/route-handler.js';
import { changePassword } from '@/modules/identity/service/authentication.js';
import { sessionCookie } from '@/lib/security/tokens.js';
import { identityResponse } from '@/lib/auth/request-context.js';

export const dynamic = 'force-dynamic';
export const POST = apiRoute(async ({ pool, hash, body, requestId }) => {
  const result = await changePassword(pool, hash, body, requestId);
  return { ...identityResponse(result.context), cookie: sessionCookie(result.token) };
}, { allowTemporary: true });

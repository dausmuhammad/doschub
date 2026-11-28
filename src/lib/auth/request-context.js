import 'server-only';
import { cookieHash, csrfToken } from '../security/tokens.js';
import { findContext } from '../../modules/identity/service/session.js';

export async function requestContext(pool, request) { return findContext(pool, cookieHash(request.headers.get('cookie') || '')); }
export function identityResponse(context) {
  return { data: { user: context.user, roles: context.roles, permissions: context.permissions }, meta: { csrf_token: csrfToken(context), expires_at: context.session.expires_at } };
}

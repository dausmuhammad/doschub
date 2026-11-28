import 'server-only';
import { randomUUID } from 'node:crypto';
import { getPool } from '../db/pool.js';
import { logger } from '../logger.js';
import { requestContext } from '../auth/request-context.js';
import { protectOrigin, protectCsrf } from '../security/request-protection.js';
import { cookieHash, clearSessionCookie } from '../security/tokens.js';
import { requireFullSession } from '../../modules/identity/service/authorization.js';
import { AppError, fail } from './errors.js';
import { jsonBody, jsonResponse } from './response.js';

export function apiRoute(handler, { publicRoute = false, allowTemporary = false, resource = 'account' } = {}) {
  return async (request, route = {}) => {
    const requestId = randomUUID();
    try {
      const mutation = !['GET', 'HEAD'].includes(request.method);
      if (mutation) protectOrigin(request);
      const pool = getPool();
      const context = publicRoute ? null : await requestContext(pool, request);
      if (!publicRoute) {
        if (!context) fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
        if (!allowTemporary) requireFullSession(context);
        if (mutation) protectCsrf(request, context);
      }
      const result = await handler({ pool, context, hash: cookieHash(request.headers.get('cookie') || ''),
        body: mutation ? await jsonBody(request) : undefined, params: await route.params || {},
        query: Object.fromEntries(new URL(request.url).searchParams), requestId });
      return jsonResponse(result.data, { ...result, requestId });
    } catch (error) {
      const known = error instanceof AppError;
      const status = known ? error.status : error?.code === '23505' ? 409 : 500;
      const code = known ? error.code : status === 409 ? (resource === 'account' ? 'ACCOUNT_CONFLICT' : 'RESOURCE_CONFLICT') : 'INTERNAL_ERROR';
      const message = known ? error.message : status === 409 ? (resource === 'account' ? 'Account information conflicts with an existing account.' : 'The slug or membership is already in use.') : 'The request could not be completed.';
      if (status === 500) logger.error({ code, request_id: requestId }, 'Application request failed.');
      const headers = { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie', 'X-Request-Id': requestId };
      if (error?.retryAfter) headers['Retry-After'] = String(error.retryAfter);
      if (status === 401) headers['Set-Cookie'] = clearSessionCookie();
      return Response.json({ error: { code, message, request_id: requestId } }, { status, headers });
    }
  };
}

import 'server-only';
import { readAuthEnv } from '../env.js';
import { fail } from '../http/errors.js';
import { csrfToken, sameToken } from './tokens.js';

export function protectOrigin(request) {
  const site = request.headers.get('sec-fetch-site');
  if (request.headers.get('origin') !== readAuthEnv().APP_ORIGIN || (site && !['same-origin', 'none'].includes(site))) fail(403, 'ORIGIN_REJECTED', 'Request origin is not allowed.');
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') fail(415, 'JSON_REQUIRED', 'JSON content is required.');
}
export function protectCsrf(request, context) {
  if (!sameToken(request.headers.get('x-csrf-token'), csrfToken(context))) fail(403, 'CSRF_REJECTED', 'Request verification failed.');
}

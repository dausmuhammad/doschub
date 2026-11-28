import { expect, it } from 'vitest';
import { newToken, tokenHash, cookieHash, sessionCookie, clearSessionCookie, csrfToken, sameToken } from '../../src/lib/security/tokens.js';
import { protectOrigin, protectCsrf } from '../../src/lib/security/request-protection.js';
import { readAuthEnv } from '../../src/lib/env.js';
import { jsonBody } from '../../src/lib/http/response.js';

it('uses opaque rotating tokens and host-only secure cookie flags', () => {
  const token = newToken();
  expect(token).toHaveLength(43); expect(newToken()).not.toBe(token);
  expect(cookieHash(sessionCookie(token))).toBe(tokenHash(token));
  expect(cookieHash()).toBeNull(); expect(cookieHash('x'.repeat(9000))).toBeNull();
  expect(cookieHash('__Host-docshub_session=bad')).toBeNull();
  expect(cookieHash(`${sessionCookie(token)}; __Host-docshub_session=${token}`)).toBeNull();
  expect(sessionCookie(token)).toContain('HttpOnly; Secure; SameSite=Lax');
  expect(sessionCookie(token)).not.toContain('Domain=');
  expect(clearSessionCookie()).toContain('Max-Age=0');
});
it('binds CSRF to the session and rejects missing, cross-site and wrong-origin mutations', () => {
  const context = { session: { token_hash: tokenHash(newToken()) } };
  const csrf = csrfToken(context);
  expect(sameToken(csrf, csrf)).toBe(true); expect(sameToken(null, csrf)).toBe(false);
  expect(sameToken('0'.repeat(64), csrf)).toBe(false);
  const headers = { Origin: process.env.APP_ORIGIN, 'Content-Type': 'application/json', 'X-CSRF-Token': csrf, 'Sec-Fetch-Site': 'same-origin' };
  const request = new Request(`${process.env.APP_ORIGIN}/api/v1/auth/logout`, { method: 'POST', headers });
  expect(() => protectOrigin(request)).not.toThrow(); expect(() => protectCsrf(request, context)).not.toThrow();
  expect(() => protectCsrf(new Request(request.url), context)).toThrow();
  for (const override of [{Origin:'https://attacker.invalid'}, { 'Sec-Fetch-Site':'cross-site' }, { 'Content-Type':'text/plain' }]) {
    expect(() => protectOrigin(new Request(request.url, { method:'POST', headers: {...headers,...override} }))).toThrow();
  }
  expect(() => protectOrigin(new Request(request.url, { method:'POST', headers:{'Content-Type':'application/json'} }))).toThrow();
});
it('requires valid secret and HTTPS outside the explicit localhost exception', () => {
  expect(() => readAuthEnv({ ...process.env, SESSION_SECRET: '' })).toThrow();
  expect(() => readAuthEnv({ ...process.env, APP_ORIGIN: 'http://example.invalid' })).toThrow();
  expect(readAuthEnv({ ...process.env, APP_ORIGIN: 'https://example.invalid' }).APP_ORIGIN).toBe('https://example.invalid');
});
it('bounds streamed JSON and never includes invalid input in public errors', async () => {
  expect(await jsonBody(new Request('http://localhost', { method:'POST', body:'{}' }))).toEqual({});
  expect(await jsonBody(new Request('http://localhost'))).toEqual({});
  await expect(jsonBody(new Request('http://localhost', { method:'POST', body:'private-invalid-json' }))).rejects.toMatchObject({ code:'INVALID_JSON' });
  await expect(jsonBody(new Request('http://localhost', { method:'POST', body:'x'.repeat(17000) }))).rejects.toMatchObject({ status:413 });
});

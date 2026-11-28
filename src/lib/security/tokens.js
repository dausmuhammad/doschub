import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readAuthEnv } from '../env.js';

export const COOKIE_NAME = '__Host-docshub_session';
export const newToken = () => randomBytes(32).toString('base64url');
export const tokenHash = value => createHash('sha256').update(value).digest('hex');
export const keyedHash = value => createHmac('sha256', readAuthEnv().SESSION_SECRET).update(value).digest('hex');
export function cookieHash(header = '') {
  if (header.length > 8192) return null;
  const values = header.split(';').map(v => v.trim()).filter(v => v.startsWith(`${COOKIE_NAME}=`));
  if (values.length !== 1) return null;
  const value = values[0].slice(COOKIE_NAME.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(value) ? tokenHash(value) : null;
}
export function csrfToken(context) { return keyedHash(`csrf:${context.session.token_hash}`); }
export function sameToken(left, right) {
  return typeof left === 'string' && /^[a-f0-9]{64}$/.test(left) && timingSafeEqual(Buffer.from(left), Buffer.from(right));
}
export function sessionCookie(token, maxAge = 8 * 60 * 60) {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
export const clearSessionCookie = () => sessionCookie('', 0);

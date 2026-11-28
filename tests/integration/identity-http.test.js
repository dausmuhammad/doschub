import { beforeAll, afterAll, expect, it } from 'vitest';
import { identityFixture, memberFixture, ADMIN_EMAIL, ADMIN_PASSWORD, requestId } from '../helpers/identity-fixtures.js';
import { csrfToken, sessionCookie } from '../../src/lib/security/tokens.js';
import { GET as me } from '../../src/app/api/v1/auth/me/route.js';
import { POST as signIn } from '../../src/app/api/v1/auth/login/route.js';
import { POST as signOut } from '../../src/app/api/v1/auth/logout/route.js';
import { POST as changePassword } from '../../src/app/api/v1/auth/change-password/route.js';
import { GET as sessions } from '../../src/app/api/v1/auth/sessions/route.js';
import { DELETE as revoke } from '../../src/app/api/v1/auth/sessions/[id]/route.js';
import { GET as users, POST as create } from '../../src/app/api/v1/users/route.js';
import { PATCH as update } from '../../src/app/api/v1/users/[id]/route.js';
import { GET as roles } from '../../src/app/api/v1/roles/route.js';
import { updateAccount } from '../../src/modules/identity/service/accounts.js';

let fixture, member;
beforeAll(async () => { fixture = await identityFixture(); member = await memberFixture(fixture); globalThis.docshubPool = fixture.runtime; });
afterAll(async () => { delete globalThis.docshubPool; await fixture?.close(); });
function call(handler, method, path, body, actor = fixture.admin, overrides = {}, id) {
  const headers = { Origin:process.env.APP_ORIGIN, 'Content-Type':'application/json', ...(actor ? { Cookie:sessionCookie(actor.token), 'X-CSRF-Token':csrfToken(actor.context) } : {}), ...overrides };
  return handler(new Request(`${process.env.APP_ORIGIN}${path}`, { method, headers, ...(body !== undefined ? {body:JSON.stringify(body)} : {}) }), {params:Promise.resolve({id})});
}
it('rejects missing/revoked sessions without caching or leaking private details', async () => {
  const response = await call(me,'GET','/api/v1/auth/me',undefined,null);
  expect(response.status).toBe(401); expect(response.headers.get('cache-control')).toContain('no-store');
  const body = await response.json(); expect(body.error.request_id).toBe(response.headers.get('x-request-id'));
  expect(JSON.stringify(body)).not.toMatch(/password|postgres|stack|token_hash/);
});
it('sets secure host-only cookies on login and returns only public identity data', async () => {
  const response = await call(signIn,'POST','/api/v1/auth/login',{email:ADMIN_EMAIL,password:ADMIN_PASSWORD},null);
  expect(response.status).toBe(200); expect(response.headers.get('set-cookie')).toContain('HttpOnly; Secure; SameSite=Lax');
  expect(response.headers.get('set-cookie')).not.toContain('Domain=');
  const body = await response.json(); expect(body.data.user.email).toBe(ADMIN_EMAIL); expect(body.meta.csrf_token).toHaveLength(64);
  expect(JSON.stringify(body)).not.toMatch(/password_hash|token_hash|auth_version/);
  const signed = await call(me,'GET','/api/v1/auth/me'); expect(signed.status).toBe(200);
});
it('enforces origin, CSRF, JSON, strict input and payload limits', async () => {
  expect((await call(signOut,'POST','/api/v1/auth/logout',{},fixture.admin,{Origin:'https://attacker.invalid'})).status).toBe(403);
  expect((await call(signOut,'POST','/api/v1/auth/logout',{},fixture.admin,{'X-CSRF-Token':'bad'})).status).toBe(403);
  expect((await call(signIn,'POST','/api/v1/auth/login',{},null,{'Content-Type':'text/plain'})).status).toBe(415);
  expect((await call(signIn,'POST','/api/v1/auth/login',{email:ADMIN_EMAIL,password:ADMIN_PASSWORD,role:'platform_admin'},null)).status).toBe(400);
  expect((await call(signIn,'POST','/api/v1/auth/login',{value:'x'.repeat(17000)},null)).status).toBe(413);
});
it('denies member administration and validates safe query/IDs', async () => {
  expect((await call(users,'GET','/api/v1/users',undefined,member)).status).toBe(403);
  expect((await call(roles,'GET','/api/v1/roles',undefined,member)).status).toBe(403);
  expect((await call(users,'GET','/api/v1/users?limit=101')).status).toBe(400);
  expect((await call(update,'PATCH','/api/v1/users/bad',{action:'deactivate'},fixture.admin,{},'bad')).status).toBe(400);
  expect((await call(update,'PATCH','/api/v1/users/missing',{action:'deactivate'},fixture.admin,{},'00000000-0000-4000-8000-000000000000')).status).toBe(404);
  const list = await call(users,'GET','/api/v1/users'); expect(list.status).toBe(200); expect((await list.json()).data.length).toBeGreaterThan(1);
  expect((await call(roles,'GET','/api/v1/roles')).status).toBe(200);
});
it('treats SQL-looking profile values as data and only returns a temporary credential on creation/reset', async () => {
  const name = "'); DROP TABLE public.users; --";
  const created = await call(create,'POST','/api/v1/users',{email:'injection@phase02.invalid',display_name:name});
  expect(created.status).toBe(201);
  const data = (await created.json()).data;
  expect(data.user.display_name).toBe(name); expect(data.temporary_password).toHaveLength(43);
  expect((await fixture.database.pool.query('SELECT count(*)::int AS count FROM public.users')).rows[0].count).toBeGreaterThan(2);
  const listed = JSON.stringify(await (await call(users,'GET','/api/v1/users')).json()); expect(listed).not.toContain(data.temporary_password);
  const duplicate = await call(create,'POST','/api/v1/users',{email:'injection@phase02.invalid',display_name:'Duplicate'}); expect(duplicate.status).toBe(409);
  const reset = await call(update,'PATCH','/api/v1/users/id',{action:'reset_password'},fixture.admin,{},data.user.id); expect(reset.status).toBe(200);
  const audit = JSON.stringify((await fixture.database.pool.query('SELECT safe_metadata FROM public.audit_events')).rows); expect(audit).not.toContain(data.temporary_password);
});
it('lists/revokes only owned sessions and blocks a fresh request after revocation', async () => {
  const result = await call(sessions,'GET','/api/v1/auth/sessions',undefined,member); expect(result.status).toBe(200);
  expect((await call(revoke,'DELETE','/api/v1/auth/sessions/id',{},member,{},fixture.admin.context.session.id)).status).toBe(404);
  const fresh = await fixture.signIn(member.email,member.password);
  const response = await call(revoke,'DELETE','/api/v1/auth/sessions/id',{},fresh,{},fresh.context.session.id);
  expect(response.status).toBe(204); expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
  expect((await call(me,'GET','/api/v1/auth/me',undefined,fresh)).status).toBe(401);
});
it('forces temporary sessions through password change and invalidates the old cookie', async () => {
  const created = await (await call(create,'POST','/api/v1/users',{email:'temporary@phase02.invalid',display_name:'Temporary'})).json();
  const temporary = await fixture.signIn('temporary@phase02.invalid',created.data.temporary_password);
  expect((await call(me,'GET','/api/v1/auth/me',undefined,temporary)).status).toBe(200);
  expect((await call(users,'GET','/api/v1/users',undefined,temporary)).status).toBe(403);
  const response = await call(changePassword,'POST','/api/v1/auth/change-password',{current_password:created.data.temporary_password,new_password:'A different synthetic password 02!'},temporary);
  expect(response.status).toBe(200); expect((await response.json()).data.user.must_change_password).toBe(false);
  expect((await call(me,'GET','/api/v1/auth/me',undefined,temporary)).status).toBe(401);
});
it('revocation after role changes invalidates existing identity and prevents subsequent API data', async () => {
  const actor = await fixture.signIn(member.email,member.password);
  const memberRole = (await fixture.database.pool.query("SELECT id FROM public.roles WHERE key='member'")).rows[0].id;
  await updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'set_global_roles',role_ids:[memberRole]},requestId());
  expect((await call(me,'GET','/api/v1/auth/me',undefined,actor)).status).toBe(401);
});
it('returns bounded Retry-After and a generic internal error without query/credential details', async () => {
  for(let i=0;i<5;i++) await call(signIn,'POST','/api/v1/auth/login',{email:'rate@phase02.invalid',password:'wrong'},null);
  const limited = await call(signIn,'POST','/api/v1/auth/login',{email:'rate@phase02.invalid',password:'wrong'},null);
  expect(limited.status).toBe(429); expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0);
  await fixture.database.pool.query('REVOKE INSERT ON public.audit_events FROM docshub_runtime');
  try {
    const response = await call(create,'POST','/api/v1/users',{email:'auditfail@phase02.invalid',display_name:'Failure'});
    expect(response.status).toBe(500); expect(JSON.stringify(await response.json())).not.toMatch(/postgres|permission denied|password|stack/);
    expect((await fixture.database.pool.query("SELECT count(*)::int AS count FROM public.users WHERE normalized_email='auditfail@phase02.invalid'")).rows[0].count).toBe(0);
  } finally { await fixture.database.pool.query('GRANT INSERT ON public.audit_events TO docshub_runtime'); }
});
it('logs out a valid current session without response content', async () => {
  const actor = await fixture.signIn();
  const response = await call(signOut,'POST','/api/v1/auth/logout',{},actor); expect(response.status).toBe(204);
  expect(await response.text()).toBe(''); expect((await call(me,'GET','/api/v1/auth/me',undefined,actor)).status).toBe(401);
});

import { beforeAll, afterAll, expect, it } from 'vitest';
import { identityFixture, memberFixture, ADMIN_PASSWORD, requestId } from '../helpers/identity-fixtures.js';
import { bootstrapAdmin, createAccount, listAccounts, listRoles, updateAccount } from '../../src/modules/identity/service/accounts.js';
import { login, changePassword } from '../../src/modules/identity/service/authentication.js';
import { listSessions, findContext, logout, revokeSession } from '../../src/modules/identity/service/session.js';
import { cookieHash, sessionCookie, tokenHash } from '../../src/lib/security/tokens.js';

let fixture, member;
beforeAll(async () => { fixture = await identityFixture(); member = await memberFixture(fixture); });
afterAll(async () => { await fixture?.close(); });

it('bootstraps only once and stores Argon2id/hash data rather than plaintext credentials', async () => {
  await expect(bootstrapAdmin(fixture.runtime, { email:'other@phase02.invalid', display_name:'Other', password:ADMIN_PASSWORD }, requestId())).rejects.toMatchObject({code:'BOOTSTRAP_COMPLETE'});
  const users = (await fixture.database.pool.query('SELECT password_hash FROM public.users')).rows;
  expect(users.every(row => row.password_hash.startsWith('$argon2id$v=19$m=19456,t=2,p=1$'))).toBe(true);
  const sessions = (await fixture.database.pool.query('SELECT token_hash FROM public.sessions')).rows;
  expect(sessions.every(row => /^[a-f0-9]{64}$/.test(row.token_hash))).toBe(true);
  expect(JSON.stringify(users)+JSON.stringify(sessions)).not.toContain(ADMIN_PASSWORD);
  expect(JSON.stringify(users)+JSON.stringify(sessions)).not.toContain(fixture.admin.token);
});
it('isolates members from admin APIs, other sessions and unknown resources', async () => {
  await expect(listAccounts(fixture.runtime, member.hash, {})).rejects.toMatchObject({status:403});
  await expect(listRoles(fixture.runtime, member.hash)).rejects.toMatchObject({status:403});
  await expect(createAccount(fixture.runtime, member.hash, {email:'no@phase02.invalid',display_name:'No'},requestId())).rejects.toMatchObject({status:403});
  await expect(revokeSession(fixture.runtime, member.hash, fixture.admin.context.session.id, requestId())).rejects.toMatchObject({status:404});
  const own = await listSessions(fixture.runtime, member.hash);
  expect(own.every(row => row.id !== fixture.admin.context.session.id)).toBe(true);
  expect(JSON.stringify(own)).not.toMatch(/token_hash|password/);
});
it('rotates an existing browser session and revokes logout/expired sessions', async () => {
  const first = await fixture.signIn(member.email, member.password);
  const second = await login(fixture.runtime, {email:member.email,password:member.password},first.hash,requestId());
  expect(second.token).not.toBe(first.token);
  expect(await findContext(fixture.runtime,first.hash)).toBeNull();
  const secondHash = cookieHash(sessionCookie(second.token));
  await logout(fixture.runtime,secondHash,requestId());
  expect(await findContext(fixture.runtime,secondHash)).toBeNull();
  const expiring = await fixture.signIn(member.email,member.password);
  await fixture.database.pool.query("UPDATE public.sessions SET created_at=now()-interval '2 hours',expires_at=now()-interval '1 hour' WHERE id=$1",[expiring.context.session.id]);
  expect(await findContext(fixture.runtime,expiring.hash)).toBeNull();
});
it('creates, pages and edits real accounts with strict scope and duplicate protection', async () => {
  const created = await createAccount(fixture.runtime,fixture.admin.hash,{email:'profile@phase02.invalid',display_name:'Profile'},requestId());
  expect(created.temporary_password).toHaveLength(43);
  await updateAccount(fixture.runtime,fixture.admin.hash,created.user.id,{action:'update_profile',email:'changed@phase02.invalid',display_name:'Changed'},requestId());
  const page = await listAccounts(fixture.runtime,fixture.admin.hash,{limit:1});
  expect(page.accounts).toHaveLength(1); expect(page.next_cursor).toBeTruthy();
  expect((await listAccounts(fixture.runtime,fixture.admin.hash,{cursor:page.next_cursor,limit:100})).accounts.every(row=>row.id>page.next_cursor)).toBe(true);
  const workspaceRole = (await listRoles(fixture.runtime,fixture.admin.hash)).find(role=>role.scope==='workspace');
  await expect(updateAccount(fixture.runtime,fixture.admin.hash,created.user.id,{action:'set_global_roles',role_ids:[workspaceRole.id]},requestId())).rejects.toMatchObject({code:'INVALID_ROLE_SCOPE'});
  await expect(createAccount(fixture.runtime,fixture.admin.hash,{email:'changed@phase02.invalid',display_name:'Duplicate'},requestId())).rejects.toMatchObject({code:'23505'});
});
it('protects the last active administrator and does not allow self-reset', async () => {
  await expect(updateAccount(fixture.runtime,fixture.admin.hash,fixture.adminUser.id,{action:'deactivate'},requestId())).rejects.toMatchObject({code:'LAST_ADMIN'});
  const memberRole = (await listRoles(fixture.runtime,fixture.admin.hash)).find(role=>role.key==='member');
  await expect(updateAccount(fixture.runtime,fixture.admin.hash,fixture.adminUser.id,{action:'set_global_roles',role_ids:[memberRole.id]},requestId())).rejects.toMatchObject({code:'LAST_ADMIN'});
  await expect(updateAccount(fixture.runtime,fixture.admin.hash,fixture.adminUser.id,{action:'reset_password'},requestId())).rejects.toMatchObject({code:'SELF_RESET_NOT_ALLOWED'});
});
it('reset revokes old sessions, enforces temporary expiry and requires a new password', async () => {
  const reset = await updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'reset_password'},requestId());
  expect(await findContext(fixture.runtime,member.hash)).toBeNull();
  await expect(fixture.signIn(member.email,member.password)).rejects.toMatchObject({code:'INVALID_CREDENTIALS'});
  const temporary = await fixture.signIn(member.email,reset.temporary_password);
  expect(temporary.context.user.must_change_password).toBe(true);
  await expect(listAccounts(fixture.runtime,temporary.hash,{})).rejects.toMatchObject({code:'PASSWORD_CHANGE_REQUIRED'});
  await expect(changePassword(fixture.runtime,temporary.hash,{current_password:reset.temporary_password,new_password:reset.temporary_password},requestId())).rejects.toMatchObject({code:'PASSWORD_UNCHANGED'});
  await expect(changePassword(fixture.runtime,temporary.hash,{current_password:'wrong',new_password:'Another synthetic password 02!'},requestId())).rejects.toMatchObject({code:'CURRENT_PASSWORD_INVALID'});
  await fixture.database.pool.query("UPDATE public.users SET temporary_password_expires_at=now()-interval '1 second' WHERE id=$1",[member.id]);
  expect(await findContext(fixture.runtime,temporary.hash)).toBeNull();
  await expect(fixture.signIn(member.email,reset.temporary_password)).rejects.toMatchObject({code:'INVALID_CREDENTIALS'});
  const again = await updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'reset_password'},requestId());
  const next = await fixture.signIn(member.email,again.temporary_password);
  const changed = await changePassword(fixture.runtime,next.hash,{current_password:again.temporary_password,new_password:member.password},requestId());
  member = {...member,...changed,hash:tokenHash(changed.token)};
  expect(await findContext(fixture.runtime,next.hash)).toBeNull();
  expect((await findContext(fixture.runtime,member.hash)).user.must_change_password).toBe(false);
});
it('deactivation blocks login and existing sessions, activation requires a new session', async () => {
  await updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'deactivate'},requestId());
  expect(await findContext(fixture.runtime,member.hash)).toBeNull();
  await expect(fixture.signIn(member.email,member.password)).rejects.toMatchObject({status:401});
  await updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'activate'},requestId());
  const signed = await fixture.signIn(member.email,member.password); member = {...member,...signed};
  expect((await findContext(fixture.runtime,member.hash)).user.id).toBe(member.id);
});
it('persists throttles for unknown accounts without revealing account existence', async () => {
  for(let i=0;i<5;i++) await expect(fixture.signIn('missing@phase02.invalid','wrong')).rejects.toMatchObject({code:'INVALID_CREDENTIALS'});
  await expect(fixture.signIn('missing@phase02.invalid','wrong')).rejects.toMatchObject({status:429});
  expect((await fixture.database.pool.query('SELECT count(*)::int AS count FROM public.auth_rate_limits')).rows[0].count).toBeGreaterThan(0);
});

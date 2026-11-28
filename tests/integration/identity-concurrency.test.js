import { expect, it } from 'vitest';
import { identityFixture, memberFixture, ADMIN_PASSWORD, requestId } from '../helpers/identity-fixtures.js';
import { bootstrapAdmin, listRoles, updateAccount } from '../../src/modules/identity/service/accounts.js';
import { findContext } from '../../src/modules/identity/service/session.js';
import { keyedHash } from '../../src/lib/security/tokens.js';

it('serializes first-admin provisioning so only one initial administrator can be created', async () => {
  const fixture = await identityFixture({seed:false});
  try {
    const results = await Promise.allSettled(['first','second'].map(name=>bootstrapAdmin(fixture.runtime,{email:`${name}@phase02.invalid`,display_name:name,password:ADMIN_PASSWORD},requestId())));
    expect(results.filter(result=>result.status==='fulfilled')).toHaveLength(1);
    expect(results.find(result=>result.status==='rejected').reason.code).toBe('BOOTSTRAP_COMPLETE');
  } finally { await fixture.close(); }
});
it('preserves an active administrator when two administrators deactivate each other in either arrival order', async () => {
  for (const reverse of [false,true]) {
    const fixture = await identityFixture();
    try {
      const member = await memberFixture(fixture,'second-admin@phase02.invalid');
      const roles = (await listRoles(fixture.runtime,fixture.admin.hash)).filter(role=>role.scope==='global');
      await updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'set_global_roles',role_ids:roles.map(role=>role.id)},requestId());
      const second = await fixture.signIn(member.email,member.password);
      const actions = [()=>updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'deactivate'},requestId()),()=>updateAccount(fixture.runtime,second.hash,fixture.adminUser.id,{action:'deactivate'},requestId())];
      const results = await Promise.allSettled((reverse ? actions.reverse() : actions).map(action=>action()));
      expect(results.filter(result=>result.status==='fulfilled')).toHaveLength(1);
      expect(Number((await fixture.database.pool.query(`SELECT count(*) FROM public.users u JOIN public.user_global_roles g ON g.user_id=u.id JOIN public.roles r ON r.id=g.role_id WHERE u.active AND r.key='platform_admin'`)).rows[0].count)).toBe(1);
    } finally { await fixture.close(); }
  }
});
it('login versus deactivation leaves no valid session after the revocation commits, in both arrival orders', async () => {
  for (const reverse of [false,true]) {
    const fixture = await identityFixture();
    try {
      const member = await memberFixture(fixture);
      const actions = [()=>fixture.signIn(member.email,member.password),()=>updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'deactivate'},requestId())];
      const results = await Promise.allSettled((reverse ? actions.reverse() : actions).map(action=>action()));
      expect(await findContext(fixture.runtime,member.hash)).toBeNull();
      for(const result of results) if(result.status==='fulfilled' && result.value.hash) expect(await findContext(fixture.runtime,result.value.hash)).toBeNull();
    } finally { await fixture.close(); }
  }
});
it('shares PostgreSQL throttle counters across independent concurrent requests and supports expired windows', async () => {
  const fixture = await identityFixture();
  try {
    const results = await Promise.allSettled(Array.from({length:8},()=>fixture.signIn('parallel@phase02.invalid','wrong')));
    expect(results.filter(result=>result.reason?.status===429)).toHaveLength(3);
    const rows = (await fixture.database.pool.query('SELECT attempts FROM public.auth_rate_limits WHERE key=$1',[keyedHash('login:parallel@phase02.invalid')])).rows;
    expect(rows[0].attempts).toBe(8);
    await fixture.database.pool.query("UPDATE public.auth_rate_limits SET resets_at=now()-interval '1 second'");
    await expect(fixture.signIn('parallel@phase02.invalid','wrong')).rejects.toMatchObject({status:401});
    await fixture.database.pool.query('UPDATE public.auth_rate_limits SET attempts=100 WHERE key=$1',[keyedHash('login:global')]);
    await expect(fixture.signIn('other@phase02.invalid','wrong')).rejects.toMatchObject({status:429});
  } finally { await fixture.close(); }
});
it('keeps audit append-only and rolls back account mutations when audit insertion fails', async () => {
  const fixture = await identityFixture();
  try {
    const member = await memberFixture(fixture);
    for(const statement of ['UPDATE public.audit_events SET action=action','DELETE FROM public.audit_events','TRUNCATE public.audit_events']) {
      await expect(fixture.runtime.query(statement)).rejects.toMatchObject({code:'42501'});
      await expect(fixture.database.pool.query(statement)).rejects.toMatchObject({code:'42501'});
    }
    await expect(fixture.runtime.query("UPDATE public.roles SET key='unsafe' WHERE key='member'")).rejects.toMatchObject({code:'42501'});
    const before = (await fixture.database.pool.query('SELECT active,auth_version FROM public.users WHERE id=$1',[member.id])).rows[0];
    await fixture.database.pool.query('REVOKE INSERT ON public.audit_events FROM docshub_runtime');
    await expect(updateAccount(fixture.runtime,fixture.admin.hash,member.id,{action:'deactivate'},requestId())).rejects.toMatchObject({code:'42501'});
    expect((await fixture.database.pool.query('SELECT active,auth_version FROM public.users WHERE id=$1',[member.id])).rows[0]).toEqual(before);
    expect((await findContext(fixture.runtime,member.hash)).user.id).toBe(member.id);
  } finally { await fixture.close(); }
});

import { expect,it } from 'vitest';
import { setTimeout as delay } from 'node:timers/promises';
import { workspaceFixture } from '../helpers/workspace-fixtures.js';
import { requestId } from '../helpers/identity-fixtures.js';
import { createWorkspace,updateWorkspace } from '../../src/modules/workspace/service/workspaces.js';
import { updateMember } from '../../src/modules/workspace/service/members.js';
import { createCollection,updateCollection } from '../../src/modules/workspace/service/collections.js';
import { updateAccount } from '../../src/modules/identity/service/accounts.js';

async function overlap(f,actions) {
  const blocker=await f.database.pool.connect();
  let results;
  try {
    await blocker.query('BEGIN'); await blocker.query('SELECT pg_advisory_xact_lock(104215,2)');
    results=Promise.allSettled(actions.map(action=>action()));
    let waiting=0;
    for(let attempt=0;attempt<100;attempt++) {
      waiting=Number((await f.database.pool.query(`SELECT count(*) AS n FROM pg_locks l JOIN pg_stat_activity a ON a.pid=l.pid WHERE l.locktype='advisory' AND l.classid=104215 AND l.objid=2 AND NOT l.granted AND a.datname=current_database()`)).rows[0].n);
      if(waiting>=actions.length) break;
      await delay(10);
    }
    expect(waiting).toBeGreaterThanOrEqual(actions.length);
  } finally {await blocker.query('COMMIT');blocker.release();}
  return results;
}
it('serializes duplicate slug creation on independent connections and retains exactly one workspace',async()=>{
  const f=await workspaceFixture();
  try {
    const results=await overlap(f,[1,2].map(()=>()=>createWorkspace(f.runtime,f.admin.hash,{name:'Parallel team',slug:'parallel'},requestId())));
    expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1);
    expect(results.find(r=>r.status==='rejected').reason.code).toBe('23505');
    expect((await f.database.pool.query("SELECT count(*)::int AS n FROM public.workspaces WHERE slug='parallel'")).rows[0].n).toBe(1);
  } finally {await f.close();}
});
it('rechecks workspace management when membership is revoked during a write, in both arrival orders',async()=>{
  for(const reverse of [false,true]) {
    const f=await workspaceFixture();
    try {
      await f.join(f.other,'workspace_admin');
      const actions=[()=>updateWorkspace(f.runtime,f.other.hash,f.workspace.id,{action:'update',name:'Concurrent edit',slug:'synthetic'},requestId()),
        ()=>updateMember(f.runtime,f.admin.hash,f.workspace.id,f.other.id,{active:false,role_ids:[f.role('workspace_admin')]},requestId())];
      const results=await overlap(f,reverse ? actions.reverse() : actions);
      expect(results.filter(r=>r.status==='fulfilled').length).toBeGreaterThanOrEqual(1);
      await expect(updateWorkspace(f.runtime,f.other.hash,f.workspace.id,{action:'update',name:'Forbidden',slug:'synthetic'},requestId())).rejects.toMatchObject({status:404});
      expect((await f.database.pool.query('SELECT active FROM public.workspace_members WHERE workspace_id=$1 AND user_id=$2',[f.workspace.id,f.other.id])).rows[0].active).toBe(false);
    } finally {await f.close();}
  }
});
it('serializes ownership transfer against owner deactivation with no orphaned collection, in both arrival orders',async()=>{
  for(const reverse of [false,true]) {
    const f=await workspaceFixture();
    try {
      const collection=await createCollection(f.runtime,f.admin.hash,f.workspace.id,{name:'Ownership race',slug:'race',owner_id:f.member.id},requestId());
      const actions=[()=>updateCollection(f.runtime,f.admin.hash,collection.id,{action:'update',name:'Ownership race',slug:'race',owner_id:f.adminUser.id,visibility:'workspace',api_version:null},requestId()),
        ()=>updateAccount(f.runtime,f.admin.hash,f.member.id,{action:'deactivate'},requestId())];
      await overlap(f,reverse ? actions.reverse() : actions);
      const row=(await f.database.pool.query('SELECT c.owner_id,u.active FROM public.collections c JOIN public.users u ON u.id=c.owner_id WHERE c.id=$1',[collection.id])).rows[0];
      expect(row).toEqual({owner_id:f.adminUser.id,active:true});
    } finally {await f.close();}
  }
});

import 'server-only';
import { validate } from '../../../lib/http/response.js';
import { fail } from '../../../lib/http/errors.js';
import { audit } from '../../audit/service/events.js';
import { roleCatalog } from '../../identity/repository/roles.js';
import { workspaceTransaction, workspaceAccess } from './authorization.js';
import { uuid, listSchema, addMemberSchema, updateMemberSchema } from '../validation/schemas.js';
import { ensureMember, memberByUser } from '../repository/workspaces.js';

async function checkedRoles(db,ids) {
  const roles = (await roleCatalog(db)).filter(role=>ids.includes(role.id));
  if(roles.length!==ids.length || roles.some(role=>role.scope!=='workspace')) fail(422,'INVALID_ROLE_SCOPE','Choose workspace roles only.');
  return roles;
}
export async function assertNotActiveOwner(db,userId,workspaceId = null) {
  const { rows } = await db.query(`SELECT EXISTS(SELECT 1 FROM public.workspaces WHERE owner_id=$1 AND active AND ($2::uuid IS NULL OR id=$2))
    OR EXISTS(SELECT 1 FROM public.collections c JOIN public.workspaces w ON w.id=c.workspace_id WHERE c.owner_id=$1 AND c.active AND w.active AND ($2::uuid IS NULL OR w.id=$2)) AS value`,[userId,workspaceId]);
  if(rows[0].value) fail(409,'OWNER_REQUIRED','Transfer active workspace and collection ownership before removing this member or disabling the account.');
}
export async function listMembers(pool,hash,id,input = {}) {
  validate(uuid,id); const fields = validate(listSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    await workspaceAccess(db,actor,id,{manage:true,includeInactive:true});
    const {rows} = await db.query(`SELECT m.id,m.user_id,m.active,u.active AS account_active,u.display_name,u.normalized_email AS email,
      ARRAY(SELECT role_id FROM public.workspace_member_roles WHERE member_id=m.id ORDER BY role_id) AS role_ids
      FROM public.workspace_members m JOIN public.users u ON u.id=m.user_id WHERE workspace_id=$1 AND ($2::uuid IS NULL OR m.id>$2) ORDER BY m.id LIMIT $3`,[id,fields.cursor||null,fields.limit+1]);
    return {items:rows.slice(0,fields.limit),next_cursor:rows.length>fields.limit ? rows[fields.limit-1].id : null};
  });
}
export async function workspaceRoles(pool,hash,id) {
  validate(uuid,id);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    await workspaceAccess(db,actor,id,{manage:true,includeInactive:true});
    return (await roleCatalog(db)).filter(role=>role.scope==='workspace');
  });
}
export async function addMember(pool,hash,id,input,requestId) {
  validate(uuid,id); const fields = validate(addMemberSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    await workspaceAccess(db,actor,id,{manage:true});
    await checkedRoles(db,fields.role_ids);
    const user = (await db.query('SELECT id FROM public.users WHERE normalized_email=$1 AND active',[fields.email])).rows[0];
    if(!user) fail(422,'INVALID_MEMBER','An active account with that email is required.');
    if((await memberByUser(db,id,user.id))?.active) fail(409,'MEMBER_EXISTS','This account is already an active member.');
    const memberId = await ensureMember(db,id,user.id);
    await db.query('DELETE FROM public.workspace_member_roles WHERE member_id=$1',[memberId]);
    await db.query('INSERT INTO public.workspace_member_roles (member_id,role_id) SELECT $1,unnest($2::uuid[])',[memberId,fields.role_ids]);
    await audit(db,{actorId:actor.user.id,action:'workspace.member_added',resourceType:'workspace',resourceId:id,requestId,metadata:{user_id:user.id}});
    return {user_id:user.id,active:true};
  });
}
export async function updateMember(pool,hash,id,userId,input,requestId,removing = false) {
  validate(uuid,id); validate(uuid,userId); const fields = validate(updateMemberSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    const {workspace} = await workspaceAccess(db,actor,id,{manage:true,includeInactive:true});
    const member = await memberByUser(db,id,userId);
    if(!member) fail(404,'NOT_FOUND','Member not found.');
    if(removing) fields.role_ids = (await db.query('SELECT role_id FROM public.workspace_member_roles WHERE member_id=$1',[member.id])).rows.map(row=>row.role_id);
    const roles = await checkedRoles(db,fields.role_ids);
    if(fields.active && !member.user_active) fail(422,'INVALID_MEMBER','Activate the account before its membership.');
    if(!fields.active) await assertNotActiveOwner(db,userId,id);
    if(workspace.owner_id===userId && !roles.some(role=>role.key==='workspace_admin')) fail(409,'OWNER_REQUIRED','The workspace owner must retain the workspace administrator role.');
    await db.query('UPDATE public.workspace_members SET active=$2,updated_at=now() WHERE id=$1',[member.id,fields.active]);
    await db.query('DELETE FROM public.workspace_member_roles WHERE member_id=$1',[member.id]);
    await db.query('INSERT INTO public.workspace_member_roles (member_id,role_id) SELECT $1,unnest($2::uuid[])',[member.id,fields.role_ids]);
    // Removing membership must not revive old restricted grants on a later rejoin.
    if(!fields.active) await db.query('DELETE FROM public.resource_grants g USING public.collections c WHERE g.collection_id=c.id AND c.workspace_id=$1 AND g.user_id=$2',[id,userId]);
    await audit(db,{actorId:actor.user.id,action:'workspace.member_updated',resourceType:'workspace',resourceId:id,requestId,metadata:{user_id:userId,active:fields.active,roles:roles.map(r=>r.key)}});
    return {user_id:userId,active:fields.active};
  });
}
export async function removeMember(pool,hash,id,userId,requestId) {
  validate(uuid,id); validate(uuid,userId);
  // The placeholder is replaced with current roles under the same mutation guard.
  return updateMember(pool,hash,id,userId,{active:false,role_ids:[userId]},requestId,true);
}

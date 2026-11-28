import 'server-only';
import { validate } from '../../../lib/http/response.js';
import { fail } from '../../../lib/http/errors.js';
import { audit } from '../../audit/service/events.js';
import { workspaceTransaction, workspaceAccess, requirePlatform } from './authorization.js';
import { listSchema, createWorkspaceSchema, updateWorkspaceSchema, uuid } from '../validation/schemas.js';
import { ensureMember, addAdminRole, visibleWorkspaces, workspaceById, memberByUser } from '../repository/workspaces.js';

export async function eligibleOwner(db, workspaceId, userId) {
  const member = await memberByUser(db,workspaceId,userId);
  if (!member?.active || !member.user_active) fail(422,'INVALID_OWNER','Choose an active workspace member as owner.');
  return member;
}
export async function insertWorkspace(db, { name,slug }, ownerId) {
  const workspace = (await db.query(`INSERT INTO public.workspaces (organization_id,name,slug,owner_id)
    SELECT id,$1,$2,$3 FROM public.organizations RETURNING *`,[name,slug,ownerId])).rows[0];
  const memberId = await ensureMember(db,workspace.id,ownerId);
  await addAdminRole(db,memberId);
  return workspace;
}
export async function listWorkspaces(pool,hash,input = {}) {
  const fields = validate(listSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    if (fields.administration) requirePlatform(actor);
    return visibleWorkspaces(db,actor.user.id,fields);
  });
}
export async function getWorkspace(pool,hash,id) {
  validate(uuid,id);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    const access = await workspaceAccess(db,actor,id,{includeInactive:true});
    return { ...access.workspace, can_manage:access.manageable, is_member:access.memberActive };
  });
}
export async function createWorkspace(pool,hash,input,requestId) {
  const fields = validate(createWorkspaceSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    requirePlatform(actor);
    const owner = fields.owner_email ? (await db.query('SELECT id FROM public.users WHERE normalized_email=$1 AND active',[fields.owner_email])).rows[0] : actor.user;
    if (!owner) fail(422,'INVALID_OWNER','Choose an active account as owner.');
    const workspace = await insertWorkspace(db,fields,owner.id);
    await audit(db,{actorId:actor.user.id,action:'workspace.created',resourceType:'workspace',resourceId:workspace.id,requestId});
    return workspace;
  });
}
export async function updateWorkspace(pool,hash,id,input,requestId) {
  validate(uuid,id); const fields = validate(updateWorkspaceSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    await workspaceAccess(db,actor,id,{manage:true,includeInactive:true});
    if (fields.action==='update') await db.query('UPDATE public.workspaces SET name=$2,slug=$3,updated_at=now() WHERE id=$1',[id,fields.name,fields.slug]);
    else if (fields.action==='set_owner') {
      const member = await eligibleOwner(db,id,fields.owner_id);
      await addAdminRole(db,member.id);
      await db.query('UPDATE public.workspaces SET owner_id=$2,updated_at=now() WHERE id=$1',[id,fields.owner_id]);
    } else {
      if (fields.action==='activate') {
        const workspace = await workspaceById(db,id);
        await eligibleOwner(db,id,workspace.owner_id);
        const invalid = (await db.query(`SELECT EXISTS(SELECT 1 FROM public.collections c JOIN public.users u ON u.id=c.owner_id JOIN public.workspace_members m ON m.workspace_id=c.workspace_id AND m.user_id=c.owner_id WHERE c.workspace_id=$1 AND c.active AND (NOT u.active OR NOT m.active)) AS value`,[id])).rows[0].value;
        if(invalid) fail(409,'OWNER_REQUIRED','Reassign inactive collection owners before activating this workspace.');
      }
      await db.query('UPDATE public.workspaces SET active=$2,updated_at=now() WHERE id=$1',[id,fields.action==='activate']);
    }
    await audit(db,{actorId:actor.user.id,action:`workspace.${fields.action}`,resourceType:'workspace',resourceId:id,requestId});
    return workspaceById(db,id);
  });
}

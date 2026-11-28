import 'server-only';
import { identityTransaction, requireFullSession } from '../../identity/service/authorization.js';
import { contextByHash } from '../../identity/repository/sessions.js';
import { fail } from '../../../lib/http/errors.js';
import { workspaceById, memberByUser } from '../repository/workspaces.js';
import { canManageWorkspace, canReadCollection } from '../domain/permissions.js';
// Shared guard also serializes identity deactivation/revocation. No nested transactions.
export function workspaceTransaction(pool, hash, work) {
  return identityTransaction(pool, async db => {
    const actor = await contextByHash(db, hash);
    requireFullSession(actor);
    return work(db, actor);
  });
}
export function requirePlatform(actor) {
  if (!actor.permissions.includes('workspaces.manage')) fail(403,'FORBIDDEN','Workspace administration is not permitted.');
}
export async function workspaceAccess(db, actor, id, { manage = false, includeInactive = false } = {}) {
  const workspace = await workspaceById(db,id);
  const member = workspace && await memberByUser(db,id,actor.user.id);
  const memberActive = Boolean(member?.active && member.user_active);
  const manageable = canManageWorkspace(actor,memberActive ? member.permissions : []);
  const organizationRead = workspace?.active && (await db.query(`SELECT EXISTS(SELECT 1 FROM public.collections WHERE workspace_id=$1 AND active AND visibility='organization') AS value`,[id])).rows[0].value;
  if (!workspace || (!workspace.active && !(includeInactive && manageable)) || (!memberActive && !manageable && !organizationRead)) fail(404,'NOT_FOUND','Workspace not found.');
  if (manage && !manageable) fail(403,'FORBIDDEN','Workspace management is not permitted.');
  return { workspace, member, memberActive, manageable };
}
export async function collectionAccess(db, actor, id, manage = false) {
  const collection = (await db.query('SELECT * FROM public.collections WHERE id=$1',[id])).rows[0];
  if (!collection) fail(404,'NOT_FOUND','Collection not found.');
  const access = await workspaceAccess(db,actor,collection.workspace_id,{includeInactive:manage});
  const granted = (await db.query(`SELECT EXISTS(SELECT 1 FROM public.resource_grants WHERE collection_id=$1 AND user_id=$2 AND permission='collection.read') AS value`,[id,actor.user.id])).rows[0].value;
  const readable = canReadCollection(collection.visibility,access.memberActive,granted,collection.active && access.workspace.active);
  // Management exposes metadata only; it never grants published/draft content access.
  if (manage ? !access.manageable : !readable) fail(404,'NOT_FOUND','Collection not found.');
  return { ...access, collection, readable };
}

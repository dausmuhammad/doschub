import { getPool } from '@/lib/db/pool';
import { requireWorkspacePage } from '@/lib/auth/workspace-page';
import { listMembers, workspaceRoles } from '@/modules/workspace/service/members';
import { listCollections, listGrants } from '@/modules/workspace/service/collections';
import { WorkspaceDetail } from './workspace-detail';

export async function WorkspacePage({params,searchParams,view = 'overview'}) {
  const {id} = await params;
  const {context,workspace} = await requireWorkspacePage(id,['settings','members'].includes(view));
  const query = await searchParams || {};
  const memberQuery = {limit:100,...(view==='members' || view==='settings' ? query : query.member_cursor ? {cursor:query.member_cursor} : {})};
  const pool = getPool(), hash = context.session.token_hash;
  const [memberResult,roles,collectionResult] = await Promise.all([
    workspace.can_manage && view!=='overview' ? listMembers(pool,hash,id,memberQuery) : {items:[]},
    workspace.can_manage && view!=='overview' ? workspaceRoles(pool,hash,id) : [],
    view==='collections' ? listCollections(pool,hash,id,{...(query.cursor ? {cursor:query.cursor} : {}),...(workspace.can_manage ? {administration:'true'} : {})}) : {items:[]},
  ]);
  const grants = workspace.can_manage && view==='collections' ? Object.fromEntries(await Promise.all(collectionResult.items.map(async item=>[item.id,await listGrants(pool,hash,item.id)]))) : {};
  return <WorkspaceDetail workspace={workspace} view={view} members={memberResult.items} roles={roles} collections={collectionResult.items} grants={grants} nextCursor={view==='collections' ? collectionResult.next_cursor : memberResult.next_cursor} memberCursor={memberResult.next_cursor} />;
}

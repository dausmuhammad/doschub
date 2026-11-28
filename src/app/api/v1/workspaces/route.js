import { apiRoute } from '@/lib/http/route-handler.js';
import { listWorkspaces, createWorkspace } from '@/modules/workspace/service/workspaces.js';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(async({pool,hash,query})=>{
  const result = await listWorkspaces(pool,hash,query);
  return {data:result.items,meta:{next_cursor:result.next_cursor}};
},{resource:'workspace'});
export const POST = apiRoute(async({pool,hash,body,requestId})=>({data:await createWorkspace(pool,hash,body,requestId),status:201}),{resource:'workspace'});

import { apiRoute } from '@/lib/http/route-handler.js';
import { getWorkspace, updateWorkspace } from '@/modules/workspace/service/workspaces.js';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(async({pool,hash,params})=>({data:await getWorkspace(pool,hash,params.id)}),{resource:'workspace'});
export const PATCH = apiRoute(async({pool,hash,params,body,requestId})=>({data:await updateWorkspace(pool,hash,params.id,body,requestId)}),{resource:'workspace'});

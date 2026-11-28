import { apiRoute } from '@/lib/http/route-handler.js';
import { workspaceRoles } from '@/modules/workspace/service/members.js';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(async({pool,hash,params})=>({data:await workspaceRoles(pool,hash,params.id)}),{resource:'workspace'});

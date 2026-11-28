import { apiRoute } from '@/lib/http/route-handler.js';
import { listMembers, addMember } from '@/modules/workspace/service/members.js';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(async({pool,hash,params,query})=>{
  const result = await listMembers(pool,hash,params.id,query);
  return {data:result.items,meta:{next_cursor:result.next_cursor}};
},{resource:'workspace'});
export const POST = apiRoute(async({pool,hash,params,body,requestId})=>({data:await addMember(pool,hash,params.id,body,requestId),status:201}),{resource:'workspace'});

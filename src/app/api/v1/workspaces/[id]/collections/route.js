import { apiRoute } from '@/lib/http/route-handler.js';
import { listCollections, createCollection } from '@/modules/workspace/service/collections.js';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(async({pool,hash,params,query})=>{
  const result = await listCollections(pool,hash,params.id,query);
  return {data:result.items,meta:{next_cursor:result.next_cursor}};
},{resource:'workspace'});
export const POST = apiRoute(async({pool,hash,params,body,requestId})=>({data:await createCollection(pool,hash,params.id,body,requestId),status:201}),{resource:'workspace'});

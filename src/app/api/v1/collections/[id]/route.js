import { apiRoute } from '@/lib/http/route-handler.js';
import { getCollection, updateCollection } from '@/modules/workspace/service/collections.js';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(async({pool,hash,params})=>({data:await getCollection(pool,hash,params.id)}),{resource:'workspace'});
export const PATCH = apiRoute(async({pool,hash,params,body,requestId})=>({data:await updateCollection(pool,hash,params.id,body,requestId)}),{resource:'workspace'});

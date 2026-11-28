import { apiRoute } from '@/lib/http/route-handler.js';
import { updateMember, removeMember } from '@/modules/workspace/service/members.js';
import { validate } from '@/lib/http/response.js';
import { emptySchema } from '@/modules/identity/validation/schemas.js';
export const dynamic = 'force-dynamic';
export const PATCH = apiRoute(async({pool,hash,params,body,requestId})=>({data:await updateMember(pool,hash,params.id,params.userId,body,requestId)}),{resource:'workspace'});
export const DELETE = apiRoute(async({pool,hash,params,body,requestId})=>{
  validate(emptySchema,body);
  await removeMember(pool,hash,params.id,params.userId,requestId);
  return {status:204};
},{resource:'workspace'});

import 'server-only';
import { validate } from '../../../lib/http/response.js';
import { fail } from '../../../lib/http/errors.js';
import { audit } from '../../audit/service/events.js';
import { workspaceTransaction, workspaceAccess, collectionAccess } from './authorization.js';
import { eligibleOwner } from './workspaces.js';
import { uuid, listSchema, createCollectionSchema, updateCollectionSchema, grantsSchema } from '../validation/schemas.js';

export async function listCollections(pool,hash,id,input = {}) {
  validate(uuid,id); const fields = validate(listSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    const access = await workspaceAccess(db,actor,id,{includeInactive:Boolean(fields.administration)});
    if(fields.administration && !access.manageable) fail(403,'FORBIDDEN','Collection management is not permitted.');
    const {rows} = await db.query(`SELECT c.* FROM public.collections c WHERE c.workspace_id=$1 AND ($2::uuid IS NULL OR c.id>$2)
      AND ($5 OR (c.active AND $6 AND (c.visibility='organization' OR ($4 AND (c.visibility='workspace' OR EXISTS(SELECT 1 FROM public.resource_grants g WHERE g.collection_id=c.id AND g.user_id=$7 AND g.permission='collection.read'))))))
      ORDER BY c.id LIMIT $3`,[id,fields.cursor||null,fields.limit+1,access.memberActive,Boolean(fields.administration),access.workspace.active,actor.user.id]);
    return {items:rows.slice(0,fields.limit),next_cursor:rows.length>fields.limit ? rows[fields.limit-1].id : null};
  });
}
export async function getCollection(pool,hash,id) {
  validate(uuid,id);
  return workspaceTransaction(pool,hash,async(db,actor)=>(await collectionAccess(db,actor,id)).collection);
}
export async function createCollection(pool,hash,id,input,requestId) {
  validate(uuid,id); const fields = validate(createCollectionSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    await workspaceAccess(db,actor,id,{manage:true});
    await eligibleOwner(db,id,fields.owner_id);
    const collection = (await db.query(`INSERT INTO public.collections (workspace_id,name,slug,owner_id,visibility,api_version) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,[id,fields.name,fields.slug,fields.owner_id,fields.visibility,fields.api_version])).rows[0];
    await audit(db,{actorId:actor.user.id,action:'collection.created',resourceType:'collection',resourceId:collection.id,requestId});
    return collection;
  });
}
export async function updateCollection(pool,hash,id,input,requestId) {
  validate(uuid,id); const fields = validate(updateCollectionSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    const {collection,workspace} = await collectionAccess(db,actor,id,true);
    if(fields.action==='update') {
      await eligibleOwner(db,workspace.id,fields.owner_id);
      await db.query('UPDATE public.collections SET name=$2,slug=$3,owner_id=$4,visibility=$5,api_version=$6,updated_at=now() WHERE id=$1',[id,fields.name,fields.slug,fields.owner_id,fields.visibility,fields.api_version]);
    } else {
      if(fields.action==='activate') await eligibleOwner(db,workspace.id,collection.owner_id);
      await db.query('UPDATE public.collections SET active=$2,updated_at=now() WHERE id=$1',[id,fields.action==='activate']);
    }
    await audit(db,{actorId:actor.user.id,action:`collection.${fields.action}`,resourceType:'collection',resourceId:id,requestId});
    return (await db.query('SELECT * FROM public.collections WHERE id=$1',[id])).rows[0];
  });
}
export async function listGrants(pool,hash,id) {
  validate(uuid,id);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    await collectionAccess(db,actor,id,true);
    return (await db.query('SELECT user_id,permission FROM public.resource_grants WHERE collection_id=$1 ORDER BY user_id',[id])).rows;
  });
}
export async function replaceGrants(pool,hash,id,input,requestId) {
  validate(uuid,id); const {user_ids} = validate(grantsSchema,input);
  return workspaceTransaction(pool,hash,async(db,actor)=>{
    const {workspace} = await collectionAccess(db,actor,id,true);
    for(const userId of user_ids) await eligibleOwner(db,workspace.id,userId);
    await db.query('DELETE FROM public.resource_grants WHERE collection_id=$1',[id]);
    await db.query(`INSERT INTO public.resource_grants (collection_id,user_id,permission) SELECT $1,unnest($2::uuid[]),'collection.read'`,[id,user_ids]);
    await audit(db,{actorId:actor.user.id,action:'collection.grants_replaced',resourceType:'collection',resourceId:id,requestId,metadata:{grant_count:user_ids.length}});
    return {user_ids};
  });
}

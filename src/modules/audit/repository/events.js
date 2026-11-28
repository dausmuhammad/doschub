import 'server-only';

export async function insertEvent(db, event) {
  await db.query(`INSERT INTO public.audit_events (actor_id,action,resource_type,resource_id,safe_metadata,correlation_id) VALUES ($1,$2,$3,$4,$5,$6)`,
    [event.actorId || null, event.action, event.resourceType, event.resourceId || null, event.metadata, event.requestId]);
}

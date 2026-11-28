import 'server-only';
export async function workspaceById(db, id) {
  return (await db.query('SELECT id,organization_id,name,slug,owner_id,active,created_at,updated_at FROM public.workspaces WHERE id=$1', [id])).rows[0];
}
export async function memberByUser(db, workspaceId, userId) {
  return (await db.query(`SELECT m.id,m.user_id,m.active,u.active AS user_active,
    ARRAY(SELECT DISTINCT p.permission_key FROM public.workspace_member_roles mr JOIN public.role_permissions p ON p.role_id=mr.role_id WHERE mr.member_id=m.id) AS permissions
    FROM public.workspace_members m JOIN public.users u ON u.id=m.user_id WHERE m.workspace_id=$1 AND m.user_id=$2`, [workspaceId,userId])).rows[0];
}
export async function ensureMember(db, workspaceId, userId) {
  return (await db.query(`INSERT INTO public.workspace_members (workspace_id,user_id) VALUES ($1,$2)
    ON CONFLICT (workspace_id,user_id) DO UPDATE SET active=true,updated_at=now() RETURNING id`, [workspaceId,userId])).rows[0].id;
}
export async function addAdminRole(db, memberId) {
  await db.query(`INSERT INTO public.workspace_member_roles (member_id,role_id) SELECT $1,id FROM public.roles WHERE key='workspace_admin' ON CONFLICT DO NOTHING`, [memberId]);
}
export async function visibleWorkspaces(db, userId, { limit, cursor, administration }) {
  const { rows } = await db.query(`SELECT w.* FROM public.workspaces w WHERE ($2::uuid IS NULL OR w.id>$2)
    AND ($4 OR (w.active AND (EXISTS(SELECT 1 FROM public.workspace_members m WHERE m.workspace_id=w.id AND m.user_id=$1 AND m.active)
      OR EXISTS(SELECT 1 FROM public.collections c WHERE c.workspace_id=w.id AND c.active AND c.visibility='organization'))))
    ORDER BY w.id LIMIT $3`, [userId,cursor || null,limit+1,Boolean(administration)]);
  return { items: rows.slice(0,limit), next_cursor: rows.length>limit ? rows[limit-1].id : null };
}

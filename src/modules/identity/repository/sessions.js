import 'server-only';

export async function contextByHash(db, hash) {
  if (!hash) return null;
  const { rows } = await db.query(`SELECT u.id,u.normalized_email AS email,u.display_name,u.must_change_password,
    s.id AS session_id,s.token_hash,s.expires_at,
    ARRAY(SELECT r.key FROM public.user_global_roles g JOIN public.roles r ON r.id=g.role_id WHERE g.user_id=u.id ORDER BY r.key) AS roles,
    ARRAY(SELECT DISTINCT p.permission_key FROM public.user_global_roles g JOIN public.role_permissions p ON p.role_id=g.role_id WHERE g.user_id=u.id ORDER BY p.permission_key) AS permissions
    FROM public.sessions s JOIN public.users u ON u.id=s.user_id
    WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at > clock_timestamp() AND u.active AND s.auth_version=u.auth_version
    AND (NOT u.must_change_password OR u.temporary_password_expires_at > clock_timestamp())`, [hash]);
  const row = rows[0];
  if (!row) return null;
  return { user: { id: row.id, email: row.email, display_name: row.display_name, must_change_password: row.must_change_password }, session: { id: row.session_id, token_hash: row.token_hash, expires_at: row.expires_at }, roles: row.roles, permissions: row.permissions };
}
export async function insertSession(db, user, hash) {
  return (await db.query(`INSERT INTO public.sessions (user_id,auth_version,token_hash,expires_at) VALUES ($1,$2,$3,now()+interval '8 hours') RETURNING id`, [user.id, user.auth_version, hash])).rows[0];
}
export async function revokeAll(db, userId) { await db.query('UPDATE public.sessions SET revoked_at=COALESCE(revoked_at,now()) WHERE user_id=$1', [userId]); }
export async function ownSessions(db, id) {
  return (await db.query(`SELECT id,created_at,expires_at FROM public.sessions WHERE user_id=$1 AND revoked_at IS NULL AND expires_at>clock_timestamp() ORDER BY created_at DESC LIMIT 100`, [id])).rows;
}

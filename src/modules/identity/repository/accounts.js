import 'server-only';

export async function accountByEmail(db, email) { return (await db.query('SELECT *, temporary_password_expires_at > clock_timestamp() AS temporary_valid FROM public.users WHERE normalized_email = $1', [email])).rows[0]; }
export async function accountById(db, id) { return (await db.query('SELECT *, temporary_password_expires_at > clock_timestamp() AS temporary_valid FROM public.users WHERE id = $1', [id])).rows[0]; }
export function publicAccount(user) {
  return { id: user.id, email: user.normalized_email, display_name: user.display_name, active: user.active, must_change_password: user.must_change_password, created_at: user.created_at };
}
export async function insertAccount(db, { email, display_name, hash, temporary }) {
  return (await db.query(`INSERT INTO public.users (normalized_email, display_name, password_hash, must_change_password, temporary_password_expires_at)
    VALUES ($1,$2,$3,$4,CASE WHEN $4 THEN now() + interval '24 hours' ELSE NULL END) RETURNING *`, [email, display_name, hash, temporary])).rows[0];
}
export async function listAccounts(db, { limit, cursor }) {
  const { rows } = await db.query(`SELECT id, normalized_email, display_name, active, must_change_password, created_at,
    ARRAY(SELECT gr.role_id FROM public.user_global_roles gr WHERE gr.user_id = u.id ORDER BY gr.role_id) AS role_ids
    FROM public.users u WHERE ($1::uuid IS NULL OR id > $1) ORDER BY id LIMIT $2`, [cursor || null, limit + 1]);
  return { accounts: rows.slice(0, limit).map(row => ({ ...publicAccount(row), role_ids: row.role_ids })), next_cursor: rows.length > limit ? rows[limit - 1].id : null };
}

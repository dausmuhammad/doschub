import 'server-only';

export async function roleCatalog(db) {
  return (await db.query(`SELECT r.id,r.key,r.name,r.scope,ARRAY(SELECT permission_key FROM public.role_permissions WHERE role_id=r.id ORDER BY permission_key) AS permissions FROM public.roles r ORDER BY r.scope,r.key`)).rows;
}
export async function assignMember(db, id, admin = false) {
  await db.query(`INSERT INTO public.user_global_roles (user_id,role_id) SELECT $1,id FROM public.roles WHERE key = 'member' OR ($2 AND key = 'platform_admin')`, [id, admin]);
}
export async function isAdmin(db, id) {
  return (await db.query(`SELECT EXISTS(SELECT 1 FROM public.user_global_roles g JOIN public.roles r ON r.id=g.role_id WHERE g.user_id=$1 AND r.key='platform_admin') AS value`, [id])).rows[0].value;
}
export async function activeAdminCount(db) {
  return Number((await db.query(`SELECT count(*) FROM public.users u JOIN public.user_global_roles g ON g.user_id=u.id JOIN public.roles r ON r.id=g.role_id WHERE u.active AND r.key='platform_admin'`)).rows[0].count);
}

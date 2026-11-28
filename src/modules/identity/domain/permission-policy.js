export const SELF_PERMISSIONS = ['account.read', 'account.password.change', 'session.read', 'session.revoke'];
export const GLOBAL_PERMISSIONS = ['users.read', 'users.create', 'users.update', 'users.reset', 'roles.read', 'roles.assign', 'workspaces.manage'];
export function can(principal, permission, { scope = 'global', ownerId } = {}) {
  if (!principal?.user?.id || scope !== 'global' || !principal.permissions?.includes(permission)) return false;
  if (SELF_PERMISSIONS.includes(permission)) return ownerId === principal.user.id;
  return GLOBAL_PERMISSIONS.includes(permission);
}

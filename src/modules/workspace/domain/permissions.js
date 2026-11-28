export function canManageWorkspace(actor, memberPermissions = []) {
  return Boolean(actor?.permissions?.includes('workspaces.manage') || memberPermissions.includes('workspace.manage'));
}
export function canReadCollection(visibility, member, granted, active = true) {
  if (!active) return false;
  if (visibility === 'organization') return true;
  if (visibility === 'workspace') return Boolean(member);
  return visibility === 'restricted' && Boolean(member && granted);
}

import { requirePage } from '@/lib/auth/page-access.js';
import { PortalShell } from '@/components/docs/portal-shell';

export const dynamic = 'force-dynamic';
export default async function AccountLayout({ children }) {
  const context = await requirePage('account.read', { allowTemporary: true });
  return <PortalShell user={context.user} canAdmin={context.permissions.includes('users.read')}>{children}</PortalShell>;
}

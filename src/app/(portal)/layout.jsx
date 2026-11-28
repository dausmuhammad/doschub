import { PortalShell } from '@/components/docs/portal-shell';
import { requirePage } from '@/lib/auth/page-access.js';

export const dynamic = 'force-dynamic';
export default async function PortalLayout({ children }) {
  const context = await requirePage('account.read');
  return <PortalShell user={context.user} canAdmin={context.permissions.includes('users.read')}>{children}</PortalShell>;
}

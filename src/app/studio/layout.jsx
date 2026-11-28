import { StudioShell } from '@/components/studio/studio-shell';
import { requirePage } from '@/lib/auth/page-access.js';

export const dynamic = 'force-dynamic';
export default async function StudioLayout({ children }) {
  const context = await requirePage('account.read');
  return <StudioShell user={context.user} canAdmin={context.permissions.includes('users.read')}>{children}</StudioShell>;
}

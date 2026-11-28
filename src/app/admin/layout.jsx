import { AdminShell } from '@/components/admin/admin-shell';
import { requirePage } from '@/lib/auth/page-access.js';

export const dynamic = 'force-dynamic';
export default async function AdminLayout({ children }) {
  const context = await requirePage('users.read');
  return <AdminShell user={context.user} canAdmin>{children}</AdminShell>;
}

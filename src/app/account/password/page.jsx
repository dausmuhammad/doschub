import { requirePage } from '@/lib/auth/page-access.js';
import { PageHeader } from '@/components/layout/page-header';
import { PasswordForm } from '@/components/identity/password-form';

export const dynamic = 'force-dynamic';
export default async function PasswordPage() {
  const context = await requirePage('account.password.change', { allowTemporary: true });
  return <><PageHeader eyebrow="YOUR ACCOUNT" title="Change password" description="Choose a unique password. Your other sessions will be signed out." /><PasswordForm mandatory={context.user.must_change_password} /></>;
}

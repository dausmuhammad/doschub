import { requirePage } from '@/lib/auth/page-access.js';
import { getPool } from '@/lib/db/pool.js';
import { listSessions } from '@/modules/identity/service/session.js';
import { PageHeader } from '@/components/layout/page-header';
import { AccountPanel } from '@/components/identity/account-panel';

export const dynamic = 'force-dynamic';
export default async function AccountPage() {
  const context = await requirePage('account.read');
  const sessions = await listSessions(getPool(), context.session.token_hash);
  return <><PageHeader eyebrow="YOUR ACCOUNT" title="Account and sessions" description="Manage your password and review your active sessions." /><AccountPanel user={context.user} sessions={sessions} /></>;
}

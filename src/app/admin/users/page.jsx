import { requirePage } from '@/lib/auth/page-access.js';
import { getPool } from '@/lib/db/pool.js';
import { listAccounts, listRoles } from '@/modules/identity/service/accounts.js';
import { PageHeader } from '@/components/layout/page-header';
import { UserManagement } from '@/components/identity/user-management';

export const dynamic = 'force-dynamic';
export default async function UsersPage({ searchParams }) {
  const context = await requirePage('users.read');
  const query = await searchParams;
  const [result, roles] = await Promise.all([listAccounts(getPool(), context.session.token_hash, query), listRoles(getPool(), context.session.token_hash)]);
  return <><PageHeader eyebrow="ADMINISTRATION" title="Users" description="Manage account access for this installation." /><UserManagement accounts={result.accounts} roles={roles} actorId={context.user.id} nextCursor={result.next_cursor} /></>;
}

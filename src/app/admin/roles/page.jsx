import { requirePage } from '@/lib/auth/page-access.js';
import { getPool } from '@/lib/db/pool.js';
import { listRoles } from '@/modules/identity/service/accounts.js';
import { PageHeader } from '@/components/layout/page-header';
import { RoleCatalog } from '@/components/identity/role-catalog';
import { Callout } from '@/components/ui/callout';

export const dynamic = 'force-dynamic';
export default async function RolesPage() {
  const context = await requirePage('roles.read');
  const roles = await listRoles(getPool(), context.session.token_hash);
  return <><PageHeader eyebrow="ADMINISTRATION" title="Roles & permissions" description="Built-in roles and their explicit permissions." /><Callout title="Roles respect their scope">Platform administrators manage installation accounts. They do not automatically gain access to restricted content. Workspace roles cannot be assigned globally.</Callout><RoleCatalog roles={roles} /></>;
}

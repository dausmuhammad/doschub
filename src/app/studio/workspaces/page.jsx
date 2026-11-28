import { requirePage } from '@/lib/auth/page-access';
import { getPool } from '@/lib/db/pool';
import { listWorkspaces } from '@/modules/workspace/service/workspaces';
import { PageHeader } from '@/components/layout/page-header';
import { WorkspaceList } from '@/components/workspace/workspace-list';
export const dynamic = 'force-dynamic';
export const metadata = { title:'Workspaces · Studio · DocsHub' };
export default async function WorkspacesPage({searchParams}) {
  const context = await requirePage('account.read');
  const result = await listWorkspaces(getPool(),context.session.token_hash,await searchParams);
  return <><PageHeader eyebrow="DOCS STUDIO" title="Workspaces" description="Choose a team to organize and maintain documentation." /><WorkspaceList items={result.items} nextCursor={result.next_cursor} /></>;
}

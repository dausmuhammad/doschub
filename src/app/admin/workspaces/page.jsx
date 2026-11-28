import { requirePage } from '@/lib/auth/page-access';
import { getPool } from '@/lib/db/pool';
import { listWorkspaces } from '@/modules/workspace/service/workspaces';
import { PageHeader } from '@/components/layout/page-header';
import { WorkspaceList } from '@/components/workspace/workspace-list';
export const dynamic = 'force-dynamic';
export const metadata = { title:'Workspaces · Administration · DocsHub' };
export default async function WorkspacesPage({searchParams}) {
  const context = await requirePage('workspaces.manage');
  const result = await listWorkspaces(getPool(),context.session.token_hash,{...await searchParams,administration:'true'});
  return <><PageHeader eyebrow="ADMINISTRATION" title="Workspaces" description="Manage teams and their workspace ownership." /><WorkspaceList items={result.items} nextCursor={result.next_cursor} administration /></>;
}

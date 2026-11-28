import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ActionDialog } from './action-dialog';
export function WorkspaceList({items,nextCursor,administration = false}) {
  const base = administration ? '/admin/workspaces' : '/studio/workspaces';
  return <div className="identity-stack">{administration ? <div className="management-toolbar"><p className="identity-help">Workspace administration manages team metadata and membership. Collection reading follows visibility and grants.</p><ActionDialog title="Create workspace" path="/api/v1/workspaces" method="POST" fields={[
    {key:'name',label:'Workspace name'},{key:'slug',label:'Workspace slug',maxLength:80},{key:'owner_email',label:'Owner email (leave blank to assign yourself)',type:'email',optional:true},
  ].filter(Boolean)} /></div> : <p className="identity-help">Your memberships and organization-visible collections determine which workspaces appear here.</p>}
    {items.length ? <div className="workspace-grid">{items.map(workspace=><Link key={workspace.id} className="workspace-tile" href={`/studio/workspaces/${workspace.id}`}><span className="workspace-code">{workspace.slug.toUpperCase()}</span><h2>{workspace.name}</h2><Badge tone={workspace.active ? 'success' : 'neutral'}>{workspace.active ? 'Active' : 'Inactive'}</Badge><span className="identity-help">Open workspace →</span></Link>)}</div> : <EmptyState title="No workspaces available" description="Ask a workspace administrator to add your account to a team." />}
    <nav className="account-actions" aria-label="Workspace pages"><Button variant="secondary" asChild><Link href={base}>First page</Link></Button>{nextCursor ? <Button variant="secondary" asChild><Link href={`${base}?cursor=${nextCursor}`}>Next page</Link></Button> : null}</nav>
  </div>;
}

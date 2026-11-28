import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PenLine } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Callout } from '@/components/ui/callout';
import { Badge } from '@/components/ui/badge';

export const metadata = { title: 'Choose a workspace · Studio · DocsHub' };
export default function StudioPage() {
  return <>
    <div className="breadcrumb">Docs Studio<span aria-hidden="true">/</span>Overview</div>
    <PageHeader eyebrow="DOCS STUDIO" title="Choose a workspace" description="Select a team to manage its collections, members, and workspace settings." />
    <section className="workspace-prompt" aria-label="Workspace selection">
      <Callout title="Workspace access">Your membership and collection visibility determine which workspaces appear in the list.</Callout>
      <Button variant="secondary" asChild><Link href="/studio/workspaces">Browse workspaces</Link></Button>
    </section>
    <Card className="workspace-card">
      <CardHeader><CardTitle>Workspace tools</CardTitle><Badge>Select a workspace</Badge></CardHeader>
      <CardContent><EmptyState icon={PenLine} title="Select a team to continue" description="Open a workspace to manage collections and membership. Document authoring is coming soon." /></CardContent>
    </Card>
  </>;
}

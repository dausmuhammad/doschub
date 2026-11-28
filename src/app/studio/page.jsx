import Link from 'next/link';
import { PenLine } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Callout } from '@/components/ui/callout';
import { Badge } from '@/components/ui/badge';

export const metadata = { title: 'Studio · DocsHub' };
export default function StudioPage() {
  return <><div className="breadcrumb">Docs Studio<span aria-hidden="true">/</span>Overview</div><PageHeader eyebrow="DOCS STUDIO" title="Room to shape your knowledge." description="A focused place to create clarity, one document at a time." /><Callout title="Choose your workspace">Open Workspaces to manage your teams and collections.</Callout><Link className="ui-button ui-button-secondary" href="/studio/workspaces">Browse workspaces</Link><Card className="workspace-card"><CardHeader><CardTitle>Your workspace</CardTitle><Badge>Not selected</Badge></CardHeader><CardContent><EmptyState icon={PenLine} title="Make space for the next idea" description="Choose a workspace to manage collections and members. Document editing and review arrive in later phases." /></CardContent></Card></>;
}

import Link from 'next/link';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Callout } from '@/components/ui/callout';
import { Button } from '@/components/ui/button';
import { requirePage } from '@/lib/auth/page-access.js';

export const metadata = { title: 'Manage access · Administration · DocsHub' };
export default async function AdminPage() {
  await requirePage('users.read');
  return <>
    <div className="breadcrumb">Administration<span aria-hidden="true">/</span>Overview</div>
    <PageHeader eyebrow="ADMINISTRATION" title="Manage installation access" description="Create user accounts, assign global roles, and manage workspaces." />
    <Callout title="Workspace membership is separate">Creating an account does not add it to a team. Assign workspace access from the workspace&apos;s Members page.</Callout>
    <Card className="workspace-card">
      <CardHeader><CardTitle>Accounts and workspaces</CardTitle></CardHeader>
      <CardContent><div className="account-actions">
        <Button asChild><Link href="/admin/users">Manage users</Link></Button>
        <Button variant="secondary" asChild><Link href="/admin/roles">View roles & permissions</Link></Button>
        <Button variant="secondary" asChild><Link href="/admin/workspaces">Manage workspaces</Link></Button>
      </div></CardContent>
    </Card>
  </>;
}

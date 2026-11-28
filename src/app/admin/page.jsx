import Link from 'next/link';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Callout } from '@/components/ui/callout';
import { Button } from '@/components/ui/button';
import { requirePage } from '@/lib/auth/page-access.js';

export const metadata = { title: 'Administration · DocsHub' };
export default async function AdminPage() {
  await requirePage('users.read');
  return <><div className="breadcrumb">Administration<span aria-hidden="true">/</span>Overview</div><PageHeader eyebrow="ADMINISTRATION" title="A considered foundation." description="Manage the people and access behind your documentation." /><Callout title="Installation access">Account administration is separate from access to workspace content.</Callout><Card className="workspace-card"><CardHeader><CardTitle>Account administration</CardTitle></CardHeader><CardContent><div className="account-actions"><Button asChild><Link href="/admin/users">Manage users</Link></Button><Button variant="secondary" asChild><Link href="/admin/roles">View roles & permissions</Link></Button></div></CardContent></Card></>;
}

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowUpRight, Search, PenLine, ShieldCheck, BookOpen } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requirePage } from '@/lib/auth/page-access.js';

export const metadata = { title: 'Documentation · DocsHub' };

export default async function PortalPage() {
  const context = await requirePage('account.read');
  return <>
    <div className="breadcrumb">Docs Portal<span aria-hidden="true">/</span>Overview</div>
    <section className="portal-hero" aria-labelledby="page-title">
      <PageHeader eyebrow="DOCS PORTAL" title="Documentation" description="Browse the teams and collections available to your account." />
      <div className="portal-search"><Search size={20} aria-hidden="true" /><Label htmlFor="portal-search" className="sr-only">Search documentation</Label><Input id="portal-search" placeholder="Search documentation" disabled aria-describedby="search-availability" /></div>
      <p id="search-availability" className="search-caption">Search is not available yet.</p>
    </section>
    <section className="workspace-section" aria-labelledby="workspace-heading">
      <div className="section-heading"><h2 id="workspace-heading">Your documentation</h2><span className="section-caption">Browse by workspace</span></div>
      <div className="workspace-prompt">
        <Card><EmptyState icon={BookOpen} title="Choose a workspace" description="Open your workspace list to find teams and collections you can access. Published documents are coming soon." /></Card>
        <Button variant="secondary" asChild><Link href="/studio/workspaces">Browse workspaces</Link></Button>
      </div>
    </section>
    <div className="surface-cards">
      <Link href="/studio" className="surface-card"><div className="surface-card-icon"><PenLine size={20} aria-hidden="true" /></div><div><h2>Docs Studio</h2><p>Manage workspace collections and members.</p></div><ArrowUpRight size={18} className="surface-card-arrow" aria-hidden="true" /></Link>
      {context.permissions.includes('users.read') ? <Link href="/admin" className="surface-card"><div className="surface-card-icon"><ShieldCheck size={20} aria-hidden="true" /></div><div><h2>Administration</h2><p>Manage accounts, roles, and workspaces.</p></div><ArrowUpRight size={18} className="surface-card-arrow" aria-hidden="true" /></Link> : null}
    </div>
  </>;
}

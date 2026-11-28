'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Callout } from '@/components/ui/callout';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/table';
import { requestApi, utcTime } from './client-api';

export function AccountPanel({ user, sessions }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  async function revoke(session) {
    setBusy(session.id); setError('');
    try { await requestApi(`/api/v1/auth/sessions/${session.id}`, { method: 'DELETE', body: {} }); router.replace(session.current ? '/login' : '/account'); router.refresh(); }
    catch (cause) { setError(cause.message); } finally { setBusy(''); }
  }
  return <div className="identity-stack"><dl className="account-details"><div><dt>Name</dt><dd>{user.display_name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div></dl><Button asChild variant="secondary"><Link href="/account/password">Change password</Link></Button>
    <section aria-labelledby="sessions-title"><h2 id="sessions-title">Active sessions</h2><p className="identity-help">Most recent 100 sessions. Changing your password signs out all other sessions.</p>
      {error ? <Callout tone="error" title="Session was not revoked">{error}</Callout> : null}
      <Table label="Your active sessions"><TableHead><TableRow><TableHeader>Started</TableHeader><TableHeader>Expires</TableHeader><TableHeader>Action</TableHeader></TableRow></TableHead><TableBody>{sessions.map(session => <TableRow key={session.id}><TableCell>{utcTime(session.created_at)} {session.current ? <Badge>Current session</Badge> : null}</TableCell><TableCell>{utcTime(session.expires_at)}</TableCell><TableCell><Button variant="secondary" size="small" disabled={Boolean(busy)} onClick={() => revoke(session)} aria-label={session.current ? 'Revoke current session' : `Revoke session started ${utcTime(session.created_at)}`}>{busy === session.id ? 'Revoking…' : 'Revoke'}</Button></TableCell></TableRow>)}</TableBody></Table>
    </section></div>;
}

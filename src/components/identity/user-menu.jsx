'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { requestApi } from './client-api';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel } from '@/components/ui/dropdown-menu';

export function UserMenu({ user }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function logout() {
    setBusy(true); setError('');
    try { await requestApi('/api/v1/auth/logout', { method: 'POST', body: {} }); router.replace('/login'); router.refresh(); }
    catch (cause) { if (cause.status === 401) { router.replace('/login'); router.refresh(); } else setError(cause.message); }
    finally { setBusy(false); }
  }
  return <div className="user-menu"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Account menu"><span className="user-initial" aria-hidden="true">{user.display_name.slice(0, 1)}</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="account-menu-content"><DropdownMenuLabel className="account-menu-label"><strong>{user.display_name}</strong><span>{user.email}</span></DropdownMenuLabel><DropdownMenuItem asChild><Link href="/account">Account & sessions</Link></DropdownMenuItem><DropdownMenuItem onSelect={logout} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</DropdownMenuItem></DropdownMenuContent></DropdownMenu>{error ? <span role="alert" className="identity-help">{error}</span> : null}</div>;
}

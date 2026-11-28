'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { requestApi } from './client-api';

export function PasswordForm({ mandatory = false }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    if (form.get('new_password') !== form.get('confirm_password')) { setError('New passwords do not match.'); setBusy(false); return; }
    try {
      await requestApi('/api/v1/auth/change-password', { method: 'POST', body: { current_password: form.get('current_password'), new_password: form.get('new_password') } });
      router.replace('/account'); router.refresh();
    } catch (cause) { setError(cause.message); } finally { setBusy(false); }
  }
  return <form className="identity-form password-form" onSubmit={submit} aria-label="Change password">
    {mandatory ? <Callout title="Choose your own password">Change the temporary password before continuing.</Callout> : null}
    {error ? <Callout tone="error" title="Password was not changed">{error}</Callout> : null}
    <div><Label htmlFor="current-password">Current password</Label><Input id="current-password" name="current_password" type="password" autoComplete="current-password" required maxLength={512} /></div>
    <div><Label htmlFor="new-password">New password</Label><Input id="new-password" name="new_password" type="password" autoComplete="new-password" required minLength={15} maxLength={512} aria-describedby="password-policy" /></div>
    <p id="password-policy" className="identity-help">Use 15–128 characters. Spaces and Unicode are allowed.</p>
    <div><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" name="confirm_password" type="password" autoComplete="new-password" required maxLength={512} /></div>
    <Button type="submit" disabled={busy}>{busy ? 'Changing password…' : 'Change password'}</Button>
  </form>;
}

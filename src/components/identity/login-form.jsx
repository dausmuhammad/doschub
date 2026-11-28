'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { requestApi } from './client-api';

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await requestApi('/api/v1/auth/login', { method: 'POST', publicMutation: true, body: { email: form.get('email'), password: form.get('password') } });
      router.replace(result.data.user.must_change_password ? '/account/password' : '/'); router.refresh();
    } catch (cause) { setError(cause.message); } finally { setBusy(false); }
  }
  return <form className="identity-form" onSubmit={submit} aria-label="Sign in">
    {error ? <Callout tone="error" title="Unable to sign in">{error}</Callout> : null}
    <div><Label htmlFor="login-email">Email</Label><Input id="login-email" name="email" type="email" autoComplete="username" required maxLength={254} /></div>
    <div><Label htmlFor="login-password">Password</Label><Input id="login-password" name="password" type="password" autoComplete="current-password" required maxLength={512} /></div>
    <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
    <p className="identity-help">Need a password reset? Contact your installation administrator.</p>
  </form>;
}

'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Callout } from '@/components/ui/callout';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/table';
import { requestApi } from './client-api';

export function UserManagement({ accounts, roles, actorId, nextCursor }) {
  const router = useRouter();
  const openerRef = useRef(null);
  const createButtonRef = useRef(null);
  const [dialog, setDialog] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [temporary, setTemporary] = useState('');
  const [revealed, setRevealed] = useState(false);
  function open(action, user, trigger) { openerRef.current = trigger; setError(''); setTemporary(''); setRevealed(false); setSelectedRoles(user?.role_ids || []); setDialog({ action, user }); }
  function close() { if (busy) return; setDialog(null); setTemporary(''); setRevealed(false); setError(''); }
  function restoreFocus(event) {
    event.preventDefault();
    const trigger = openerRef.current?.isConnected ? openerRef.current : createButtonRef.current;
    trigger?.focus();
  }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      let body = { action: dialog.action };
      if (dialog.action === 'create' || dialog.action === 'update_profile') body = { ...(dialog.action === 'update_profile' ? body : {}), email: form.get('email'), display_name: form.get('display_name') };
      if (dialog.action === 'set_global_roles') body.role_ids = selectedRoles;
      const result = await requestApi(dialog.action === 'create' ? '/api/v1/users' : `/api/v1/users/${dialog.user.id}`, { method: dialog.action === 'create' ? 'POST' : 'PATCH', body });
      if (result.data.current_session_revoked) { router.replace('/login'); router.refresh(); return; }
      if (result.data.temporary_password) { setTemporary(result.data.temporary_password); setRevealed(false); }
      else { setDialog(null); }
      router.refresh();
    } catch (cause) { setError(cause.message); } finally { setBusy(false); }
  }
  const titles = { create: 'Create account', update_profile: 'Edit account', set_global_roles: 'Assign global roles', reset_password: 'Reset password', activate: 'Activate account', deactivate: 'Deactivate account' };
  return <div className="identity-stack"><div className="management-toolbar"><p className="identity-help">Manage installation accounts. Workspace roles are assigned separately.</p><Button ref={createButtonRef} onClick={event => open('create', undefined, event.currentTarget)}>Create account</Button></div>
    <Table label="Installation accounts"><TableHead><TableRow><TableHeader>Account</TableHeader><TableHeader>Status</TableHeader><TableHeader>Actions</TableHeader></TableRow></TableHead><TableBody>{accounts.map(user => <TableRow key={user.id}><TableCell><strong>{user.display_name}</strong><br /><span>{user.email}</span></TableCell><TableCell><Badge tone={user.active ? 'success' : 'neutral'}>{user.active ? 'Active' : 'Inactive'}</Badge>{user.must_change_password ? <Badge tone="warning">Password change required</Badge> : null}</TableCell><TableCell><div className="account-actions"><Button variant="secondary" size="small" onClick={event => open('update_profile', user, event.currentTarget)} aria-label={`Edit ${user.email}`}>Edit</Button><Button variant="secondary" size="small" onClick={event => open('set_global_roles', user, event.currentTarget)} aria-label={`Roles for ${user.email}`}>Roles</Button><Button variant="ghost" size="small" onClick={event => open(user.active ? 'deactivate' : 'activate', user, event.currentTarget)} aria-label={`${user.active ? 'Deactivate' : 'Activate'} ${user.email}`}>{user.active ? 'Deactivate' : 'Activate'}</Button>{user.id !== actorId ? <Button variant="ghost" size="small" onClick={event => open('reset_password', user, event.currentTarget)} aria-label={`Reset password for ${user.email}`}>Reset password</Button> : null}</div></TableCell></TableRow>)}</TableBody></Table>
    <div className="account-actions"><Button variant="secondary" disabled={!nextCursor} onClick={() => router.push(`/admin/users?cursor=${nextCursor}`)}>Next page</Button><Button variant="ghost" onClick={() => router.push('/admin/users')}>First page</Button></div>
    <Dialog open={Boolean(dialog)} onOpenChange={value => { if (!value) close(); }}><DialogContent onCloseAutoFocus={restoreFocus}><DialogTitle className="ui-card-title">{temporary ? 'Temporary password' : titles[dialog?.action]}</DialogTitle><DialogDescription className="identity-help">{temporary ? 'Shown once in this dialog. Share securely. It expires in 24 hours and must be changed.' : dialog?.user ? dialog.user.email : 'Create an account with a temporary password.'}</DialogDescription>
      {temporary ? <div className="identity-form"><Label htmlFor="temporary-password">Temporary password</Label><Input id="temporary-password" type={revealed ? 'text' : 'password'} readOnly value={temporary} autoComplete="off" /><Button variant="secondary" onClick={() => setRevealed(value => !value)}>{revealed ? 'Hide password' : 'Show password'}</Button><Button onClick={close}>Done</Button></div> : <form className="identity-form" onSubmit={submit}>
        {error ? <Callout tone="error" title="Account was not changed">{error}</Callout> : null}
        {dialog && ['create', 'update_profile'].includes(dialog.action) ? <><div><Label htmlFor="account-name">Name</Label><Input id="account-name" name="display_name" required maxLength={100} defaultValue={dialog.user?.display_name || ''} /></div><div><Label htmlFor="account-email">Email</Label><Input id="account-email" name="email" type="email" required maxLength={254} defaultValue={dialog.user?.email || ''} /></div></> : null}
        {dialog?.action === 'set_global_roles' ? <fieldset><legend>Global roles</legend>{roles.filter(role => role.scope === 'global').map(role => <div className="role-option" key={role.id}><Checkbox id={`global-role-${role.id}`} checked={selectedRoles.includes(role.id)} disabled={busy} onCheckedChange={checked => setSelectedRoles(previous => checked === true ? [...previous, role.id] : previous.filter(id => id !== role.id))} /><Label htmlFor={`global-role-${role.id}`}>{role.name}</Label></div>)}<p className="identity-help">Changing roles revokes the account’s active sessions.</p></fieldset> : null}
        {dialog && ['deactivate', 'reset_password'].includes(dialog.action) ? <Callout title="Confirm this change">All active sessions for this account will be revoked.</Callout> : null}
        <div className="account-actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</Button><Button variant="secondary" onClick={close} disabled={busy}>Cancel</Button></div>
      </form>}
    </DialogContent></Dialog>
  </div>;
}

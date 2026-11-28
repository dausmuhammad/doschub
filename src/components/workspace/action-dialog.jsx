'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Callout } from '@/components/ui/callout';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { requestApi } from '@/components/identity/client-api';

export function ActionDialog({ title, description = 'Changes take effect immediately for workspace access.', path, method = 'PATCH', values = {}, fields = [], variant = 'secondary' }) {
  const [open,setOpen] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const router = useRouter();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const body = {...values};
    for(const field of fields) {
      if(field.type==='checks') body[field.key] = [...(field.preserve || []),...form.getAll(field.key)];
      else if(field.optional && !field.nullable && !form.get(field.key)) delete body[field.key];
      else body[field.key] = field.nullable && !form.get(field.key) ? null : form.get(field.key);
    }
    try { await requestApi(path,{method,body}); setOpen(false); router.refresh(); }
    catch(cause) { setError(cause.message); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={value=>{if(!busy){setOpen(value);setError('');}}}>
    <DialogTrigger asChild><Button variant={variant}>{title}</Button></DialogTrigger>
    <DialogContent><DialogTitle className="ui-card-title">{title}</DialogTitle><DialogDescription className="identity-help">{description}</DialogDescription>
      <form className="identity-form workspace-action-form" onSubmit={submit}>
        {error ? <Callout tone="error" title="Change was not saved">{error}</Callout> : null}
        {fields.map(field=>field.type==='checks' ? <fieldset key={field.key}><legend>{field.label}</legend>{field.options.map(option=><div className="role-option" key={option.value}><Checkbox id={`workspace-${field.key}-${option.value}`} name={field.key} value={option.value} defaultChecked={field.value?.includes(option.value) || false} disabled={busy} /><Label htmlFor={`workspace-${field.key}-${option.value}`}>{option.label}</Label></div>)}</fieldset> :
          <div key={field.key}><Label htmlFor={`workspace-${field.key}`}>{field.label}</Label>{field.options ? <Select name={field.key} defaultValue={field.value || field.options[0]?.value} required={!field.optional} disabled={busy}><SelectTrigger id={`workspace-${field.key}`}><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent>{field.options.map(option=><SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent></Select> : <Input id={`workspace-${field.key}`} name={field.key} type={field.type || 'text'} defaultValue={field.value || ''} required={!field.optional} maxLength={field.maxLength || 150} disabled={busy} />}</div>)}
        <div className="account-actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</Button><Button variant="ghost" disabled={busy} onClick={()=>setOpen(false)}>Cancel</Button></div>
      </form>
    </DialogContent>
  </Dialog>;
}

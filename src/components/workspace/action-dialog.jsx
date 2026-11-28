'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
        {fields.map(field=>field.type==='checks' ? <fieldset key={field.key}><legend>{field.label}</legend>{field.options.map(option=><label className="role-option" key={option.value}><input type="checkbox" name={field.key} value={option.value} defaultChecked={field.value?.includes(option.value)} />{option.label}</label>)}</fieldset> :
          <div key={field.key}><Label htmlFor={`workspace-${field.key}`}>{field.label}</Label>{field.options ? <select className="ui-input" id={`workspace-${field.key}`} name={field.key} defaultValue={field.value || ''} required={!field.optional}>{field.options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select> : <Input id={`workspace-${field.key}`} name={field.key} type={field.type || 'text'} defaultValue={field.value || ''} required={!field.optional} maxLength={field.maxLength || 150} />}</div>)}
        <div className="account-actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Confirm'}</Button><Button variant="ghost" disabled={busy} onClick={()=>setOpen(false)}>Cancel</Button></div>
      </form>
    </DialogContent>
  </Dialog>;
}

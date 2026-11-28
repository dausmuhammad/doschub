import { CircleAlert, Info, LockKeyhole } from 'lucide-react';
import { cn } from '@/lib/utils';

const tones = { info: 'callout-info', error: 'callout-error', forbidden: 'callout-forbidden' };
export function Callout({ title, children, tone = 'info', className }) {
  const Icon = tone === 'forbidden' ? LockKeyhole : tone === 'error' ? CircleAlert : Info;
  return <div role={tone === 'error' ? 'alert' : 'note'} className={cn('ui-callout', tones[tone] || tones.info, className)}>
    <Icon size={18} aria-hidden="true" /><div><p className="callout-title">{title}</p>{children ? <div className="callout-description">{children}</div> : null}</div>
  </div>;
}

import { cn } from '@/lib/utils';

const tones = { neutral: 'badge-neutral', info: 'badge-info', success: 'badge-success', warning: 'badge-warning', danger: 'badge-danger', purple: 'badge-purple' };
const methods = { GET: 'info', POST: 'success', PUT: 'warning', PATCH: 'purple', DELETE: 'danger' };

export function Badge({ tone = 'neutral', className, ...props }) {
  return <span className={cn('ui-badge', tones[tone] || tones.neutral, className)} {...props} />;
}
export function HttpMethodBadge({ method }) {
  return <Badge tone={methods[method] || 'neutral'}>{method}</Badge>;
}

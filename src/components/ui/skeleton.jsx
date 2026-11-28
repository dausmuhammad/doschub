import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" className={cn('ui-skeleton', className)} {...props} />;
}
export function LoadingState({ label = 'Loading…' }) {
  return <div className="loading-state" role="status"><span className="sr-only">{label}</span><Skeleton className="skeleton-title" /><Skeleton /><Skeleton /></div>;
}

import { FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({ title, description, icon: Icon = FolderOpen, children, className }) {
  return <div className={cn('empty-state', className)}><div className="empty-state-icon"><Icon size={25} strokeWidth={1.5} aria-hidden="true" /></div><h2>{title}</h2><p>{description}</p>{children ? <div className="empty-state-actions">{children}</div> : null}</div>;
}

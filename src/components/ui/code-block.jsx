import { cn } from '@/lib/utils';

export function CodeBlock({ children, label = 'Code example', className }) {
  return <pre tabIndex={0} aria-label={label} className={cn('ui-code-block', className)}><code>{children}</code></pre>;
}

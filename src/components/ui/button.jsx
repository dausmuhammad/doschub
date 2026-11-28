import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva('ui-button', {
  variants: {
    variant: { primary: 'ui-button-primary', secondary: 'ui-button-secondary', ghost: 'ui-button-ghost', destructive: 'ui-button-destructive' },
    size: { default: '', small: 'ui-button-small', icon: 'ui-button-icon' },
  },
  defaultVariants: { variant: 'primary', size: 'default' },
});

export function Button({ asChild = false, variant, size, className, type = 'button', ...props }) {
  const Component = asChild ? Slot : 'button';
  return <Component {...(!asChild ? { type } : {})} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

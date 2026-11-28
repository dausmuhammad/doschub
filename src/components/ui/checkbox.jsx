'use client';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Checkbox({ className, ...props }) {
  return <CheckboxPrimitive.Root className={cn('ui-checkbox', className)} {...props}>
    <CheckboxPrimitive.Indicator className="checkbox-indicator"><Check size={14} strokeWidth={2.5} aria-hidden="true" /></CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>;
}

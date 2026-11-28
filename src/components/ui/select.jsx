'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Select = SelectPrimitive.Root;
export const SelectValue = SelectPrimitive.Value;

export function SelectTrigger({ children, className, ...props }) {
  return <SelectPrimitive.Trigger className={cn('ui-input select-trigger', className)} {...props}>
    {children}<SelectPrimitive.Icon asChild><ChevronDown size={16} aria-hidden="true" /></SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>;
}
export function SelectContent({ children, className, ...props }) {
  return <SelectPrimitive.Portal><SelectPrimitive.Content position="popper" sideOffset={4} className={cn('select-content', className)} {...props}>
    <SelectPrimitive.ScrollUpButton className="select-scroll-button"><ChevronUp size={16} aria-hidden="true" /></SelectPrimitive.ScrollUpButton>
    <SelectPrimitive.Viewport className="select-viewport">{children}</SelectPrimitive.Viewport>
    <SelectPrimitive.ScrollDownButton className="select-scroll-button"><ChevronDown size={16} aria-hidden="true" /></SelectPrimitive.ScrollDownButton>
  </SelectPrimitive.Content></SelectPrimitive.Portal>;
}
export function SelectItem({ children, className, ...props }) {
  return <SelectPrimitive.Item className={cn('select-item', className)} {...props}>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator className="select-item-indicator"><Check size={16} aria-hidden="true" /></SelectPrimitive.ItemIndicator>
  </SelectPrimitive.Item>;
}

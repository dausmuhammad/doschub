'use client';

import * as Menu from '@radix-ui/react-dropdown-menu';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;
export const DropdownMenuRadioGroup = Menu.RadioGroup;
export const DropdownMenuLabel = Menu.Label;
export function DropdownMenuItem({ className, ...props }) {
  return <Menu.Item className={cn('dropdown-item', className)} {...props} />;
}
export function DropdownMenuContent({ className, sideOffset = 8, ...props }) {
  return <Menu.Portal><Menu.Content sideOffset={sideOffset} className={cn('dropdown-content', className)} {...props} /></Menu.Portal>;
}
export function DropdownMenuRadioItem({ children, className, ...props }) {
  return <Menu.RadioItem className={cn('dropdown-item', className)} {...props}><span className="dropdown-indicator"><Menu.ItemIndicator><Check size={15} aria-hidden="true" /></Menu.ItemIndicator></span>{children}</Menu.RadioItem>;
}

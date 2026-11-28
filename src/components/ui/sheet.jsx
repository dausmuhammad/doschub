'use client';

import { Dialog, DialogTrigger, DialogClose, DialogTitle, DialogDescription, DialogContent } from './dialog';
import { cn } from '@/lib/utils';

export const Sheet = Dialog;
export const SheetTrigger = DialogTrigger;
export const SheetClose = DialogClose;
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;
export function SheetContent({ className, ...props }) {
  return <DialogContent className={cn('sheet-content', className)} {...props} />;
}

'use client';

import { useState } from 'react';
import { Menu, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { SurfaceLinks, SurfaceNavigation } from './surface-navigation';

export function MobileNavigation({ surface, canAdmin = false }) {
  const [open, setOpen] = useState(false);
  return <Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><Button variant="ghost" size="icon" className="mobile-menu-button" aria-label="Open navigation"><Menu size={22} aria-hidden="true" /></Button></SheetTrigger><SheetContent>
    <SheetTitle className="sheet-title"><BookOpen size={23} aria-hidden="true" />DocsHub</SheetTitle><SheetDescription className="sheet-description">Explore your documentation space.</SheetDescription>
    <SurfaceLinks canAdmin={canAdmin} onNavigate={() => setOpen(false)} /><SurfaceNavigation surface={surface} onNavigate={() => setOpen(false)} />
  </SheetContent></Sheet>;
}

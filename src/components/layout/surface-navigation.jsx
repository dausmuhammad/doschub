'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, LayoutDashboard, FileText, Braces, Network, ClipboardCheck, ImageIcon, Users, Settings, Layers, ShieldCheck, ScrollText, BookMarked } from 'lucide-react';
import { cn } from '@/lib/utils';

const surfaces = [{ href: '/', label: 'Portal' }, { href: '/studio', label: 'Studio' }, { href: '/admin', label: 'Admin' }];
const navigation = {
  portal: { label: 'Library', items: [{ label: 'Overview', href: '/', icon: BookOpen }, { label: 'Workspaces', href: '/studio/workspaces', icon: Layers }, { label: 'Collections', icon: FileText }, { label: 'Bookmarks', icon: BookMarked }] },
  studio: { label: 'Workspace', items: [{ label: 'Workspaces', href: '/studio/workspaces', icon: Layers }, { label: 'Overview', href: '/studio', icon: LayoutDashboard }, { label: 'Documents', icon: FileText }, { label: 'API Reference', icon: Braces }, { label: 'Navigation', icon: Network }, { label: 'Review Queue', icon: ClipboardCheck }, { label: 'Media', icon: ImageIcon }, { label: 'Members', icon: Users }, { label: 'Settings', icon: Settings }] },
  admin: { label: 'Administration', items: [{ label: 'Overview', href: '/admin', icon: LayoutDashboard }, { label: 'Workspaces', href: '/admin/workspaces', icon: Layers }, { label: 'Users', href: '/admin/users', icon: Users }, { label: 'Roles & Permissions', href: '/admin/roles', icon: ShieldCheck }, { label: 'Publishing Policies', icon: ClipboardCheck }, { label: 'Audit Logs', icon: ScrollText }, { label: 'Settings', icon: Settings }] },
};

export function SurfaceLinks({ onNavigate, canAdmin = false }) {
  const pathname = usePathname();
  return <nav aria-label="Application areas" className="surface-links">{surfaces.filter(item => canAdmin || item.href !== '/admin').map(({ href, label }) => <Link key={href} href={href} onClick={onNavigate} aria-current={pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'page' : undefined}>{label}</Link>)}</nav>;
}

export function SurfaceNavigation({ surface, onNavigate }) {
  const config = navigation[surface];
  const pathname = usePathname();
  return <nav aria-label={`${config.label} navigation`} className="side-navigation"><p className="nav-label">{config.label}</p><ul>{config.items.map(({ label, href, icon: Icon }) => <li key={label}>{href
    ? <Link href={href} onClick={onNavigate} className={cn('side-link', pathname === href && 'side-link-active')} aria-current={pathname === href ? 'page' : undefined}><Icon size={18} strokeWidth={1.7} aria-hidden="true" />{label}</Link>
    : <span className="side-link side-link-unavailable" aria-disabled="true"><Icon size={18} strokeWidth={1.7} aria-hidden="true" />{label}<span className="sr-only"> — not available</span></span>}
  </li>)}</ul></nav>;
}

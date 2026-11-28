'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
export function WorkspaceSwitcher({items}) {
  const pathname = usePathname();
  const selected = items.find(item=>pathname.includes(`/workspaces/${item.id}`));
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="workspace-select" aria-label="Choose a workspace"><span className="workspace-dot" aria-hidden="true" /><span>{selected?.slug.toUpperCase() || 'Choose a workspace'}</span><ChevronDown size={14} aria-hidden="true" /></Button></DropdownMenuTrigger><DropdownMenuContent className="workspace-menu">{items.map(item=><DropdownMenuItem asChild key={item.id}><Link href={`/studio/workspaces/${item.id}`}>{item.name}</Link></DropdownMenuItem>)}<DropdownMenuItem asChild><Link href="/studio/workspaces">All workspaces</Link></DropdownMenuItem></DropdownMenuContent></DropdownMenu>;
}

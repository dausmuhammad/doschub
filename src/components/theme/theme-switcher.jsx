'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@/components/ui/dropdown-menu';

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
export function ThemeSwitcher() {
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const { theme, setTheme } = useTheme();
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Choose theme"><Sun className="theme-sun" size={19} aria-hidden="true" /><Moon className="theme-moon" size={19} aria-hidden="true" /></Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" aria-label="Color theme"><DropdownMenuRadioGroup value={mounted ? theme : undefined} onValueChange={setTheme}>
      <DropdownMenuRadioItem value="light"><Sun size={16} aria-hidden="true" />Light</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="dark"><Moon size={16} aria-hidden="true" />Dark</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="system"><Monitor size={16} aria-hidden="true" />System</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup></DropdownMenuContent>
  </DropdownMenu>;
}

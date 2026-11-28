'use client';

import { ThemeProvider as Provider } from 'next-themes';

export function ThemeProvider({ children }) {
  return <Provider attribute="class" defaultTheme="system" enableSystem storageKey="docshub-theme" disableTransitionOnChange>{children}</Provider>;
}

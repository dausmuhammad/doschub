import './globals.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import { ThemeProvider } from '@/components/theme/theme-provider';

export const metadata = { title: 'DocsHub', description: 'A shared home for your team’s knowledge' };

export default function RootLayout({ children }) {
  return <html lang="en" suppressHydrationWarning><body><ThemeProvider>{children}</ThemeProvider></body></html>;
}

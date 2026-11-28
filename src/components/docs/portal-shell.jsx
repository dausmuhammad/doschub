import { AppHeader } from '@/components/layout/app-header';
import { SurfaceNavigation } from '@/components/layout/surface-navigation';
import { BookOpen } from 'lucide-react';

export function PortalShell({ children, user, canAdmin = false }) {
  return <div className="app-shell portal-shell"><AppHeader surface="portal" user={user} canAdmin={canAdmin} /><div className="shell-grid"><aside className="app-sidebar" aria-label="Portal sidebar"><SurfaceNavigation surface="portal" /><div className="sidebar-note"><BookOpen size={18} aria-hidden="true" /><p>A shared source<br />of understanding.</p></div></aside><main className="main-content" id="main-content" tabIndex={-1}>{children}<footer className="page-footer">DocsHub<span>Built for shared understanding.</span></footer></main></div></div>;
}

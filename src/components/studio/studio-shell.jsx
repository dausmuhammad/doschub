import { AppHeader } from '@/components/layout/app-header';
import { SurfaceNavigation } from '@/components/layout/surface-navigation';

export function StudioShell({ children, user, canAdmin = false }) {
  return <div className="app-shell studio-shell"><AppHeader surface="studio" user={user} canAdmin={canAdmin} /><div className="shell-grid"><aside className="app-sidebar" aria-label="Studio sidebar"><SurfaceNavigation surface="studio" /><p className="sidebar-caption">Collections and membership by team.</p></aside><main className="main-content" id="main-content" tabIndex={-1}>{children}</main></div></div>;
}

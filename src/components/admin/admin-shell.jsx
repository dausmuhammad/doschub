import { AppHeader } from '@/components/layout/app-header';
import { SurfaceNavigation } from '@/components/layout/surface-navigation';

export function AdminShell({ children, user, canAdmin = false }) {
  return <div className="app-shell admin-shell"><AppHeader surface="admin" user={user} canAdmin={canAdmin} /><div className="shell-grid"><aside className="app-sidebar" aria-label="Admin sidebar"><SurfaceNavigation surface="admin" /><p className="sidebar-caption">Manage accounts and workspace access.</p></aside><main className="main-content" id="main-content" tabIndex={-1}>{children}</main></div></div>;
}

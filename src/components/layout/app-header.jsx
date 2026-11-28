import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { ThemeSwitcher } from '@/components/theme/theme-switcher';
import { SurfaceLinks } from './surface-navigation';
import { MobileNavigation } from './mobile-navigation';
import { UserMenu } from '@/components/identity/user-menu';
import { pageContext } from '@/lib/auth/page-access';
import { getPool } from '@/lib/db/pool';
import { listWorkspaces } from '@/modules/workspace/service/workspaces';
import { WorkspaceSwitcher } from '@/components/workspace/workspace-switcher';

export async function AppHeader({ surface = 'portal', user, canAdmin = false }) {
  const context = user ? await pageContext() : null;
  const workspaces = context && !context.user.must_change_password ? await listWorkspaces(getPool(),context.session.token_hash,{limit:100}) : {items:[]};
  return <><a className="skip-link" href="#main-content">Skip to content</a><header className="app-header"><div className="header-leading"><MobileNavigation surface={surface} canAdmin={canAdmin} /><Link href="/" className="brand" aria-label="DocsHub home"><span className="brand-icon"><BookOpen size={21} strokeWidth={1.8} aria-hidden="true" /></span><span>Docs<span className="brand-light">Hub</span></span></Link><span className="header-divider" aria-hidden="true" /><WorkspaceSwitcher items={workspaces.items.map(({id,name,slug})=>({id,name,slug}))} /></div><div className="header-actions"><div className="desktop-surface-links"><SurfaceLinks canAdmin={canAdmin} /></div><ThemeSwitcher />{user ? <UserMenu user={user} /> : null}</div></header></>;
}

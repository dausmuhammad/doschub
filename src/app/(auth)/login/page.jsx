import { redirect } from 'next/navigation';
import { BookOpen } from 'lucide-react';
import { pageContext } from '@/lib/auth/page-access.js';
import { LoginForm } from '@/components/identity/login-form';
import { ThemeSwitcher } from '@/components/theme/theme-switcher';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in · DocsHub' };
export default async function LoginPage() {
  const context = await pageContext();
  if (context) redirect(context.user.must_change_password ? '/account/password' : '/');
  return <main className="login-page" id="main-content"><div className="login-theme"><ThemeSwitcher /></div><div className="login-card"><div className="brand"><span className="brand-icon"><BookOpen size={21} aria-hidden="true" /></span><span>DocsHub</span></div><p className="eyebrow">YOUR KNOWLEDGE SPACE</p><h1>Welcome back.</h1><p className="page-description">Sign in to your documentation space.</p><LoginForm /></div></main>;
}

import 'server-only';
import { notFound } from 'next/navigation';
import { pageContext, requirePage } from './page-access.js';
import { getPool } from '../db/pool.js';
import { getWorkspace } from '../../modules/workspace/service/workspaces.js';

const sectionTitles = { overview:'Overview', members:'Members', collections:'Collections', settings:'Settings' };

export async function workspacePageMetadata(params, view = 'overview') {
  const generic = { title:'DocsHub' };
  const context = await pageContext();
  if (!context || context.user.must_change_password || !sectionTitles[view]) return generic;
  const {id} = await params;
  try {
    const workspace = await getWorkspace(getPool(), context.session.token_hash, id);
    if (['members','settings'].includes(view) && !workspace.can_manage) return generic;
    return { title:`${workspace.name} · ${sectionTitles[view]} · DocsHub` };
  } catch (error) {
    if ([400,401,403,404].includes(error.status)) return generic;
    throw error;
  }
}
export async function requireWorkspacePage(id,manage = false) {
  const context = await requirePage('account.read');
  try {
    const workspace = await getWorkspace(getPool(),context.session.token_hash,id);
    if(manage && !workspace.can_manage) notFound();
    return {context,workspace};
  } catch(error) {
    if([400,403,404].includes(error.status)) notFound();
    throw error;
  }
}

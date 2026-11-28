import 'server-only';
import { notFound } from 'next/navigation';
import { requirePage } from './page-access.js';
import { getPool } from '../db/pool.js';
import { getWorkspace } from '../../modules/workspace/service/workspaces.js';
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

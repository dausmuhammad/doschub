import 'server-only';
import { headers } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { getPool } from '../db/pool.js';
import { cookieHash } from '../security/tokens.js';
import { findContext } from '../../modules/identity/service/session.js';
import { can } from '../../modules/identity/domain/permission-policy.js';
import { cache } from 'react';

export const pageContext = cache(async function pageContext() {
  const header = await headers();
  return findContext(getPool(), cookieHash(header.get('cookie') || ''));
});
export async function requirePage(permission, { allowTemporary = false } = {}) {
  const context = await pageContext();
  if (!context) redirect('/login');
  if (context.user.must_change_password && !allowTemporary) redirect('/account/password');
  if (!can(context, permission, { ownerId: context.user.id })) notFound();
  return context;
}

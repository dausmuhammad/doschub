import { apiRoute } from '@/lib/http/route-handler.js';
import { createAccount, listAccounts } from '@/modules/identity/service/accounts.js';

export const dynamic = 'force-dynamic';
export const GET = apiRoute(async ({ pool, hash, query }) => {
  const result = await listAccounts(pool, hash, query);
  return { data: result.accounts, meta: { next_cursor: result.next_cursor } };
});
export const POST = apiRoute(async ({ pool, hash, body, requestId }) => ({ data: await createAccount(pool, hash, body, requestId), status: 201 }));

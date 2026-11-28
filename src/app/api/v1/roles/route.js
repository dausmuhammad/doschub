import { apiRoute } from '@/lib/http/route-handler.js';
import { listRoles } from '@/modules/identity/service/accounts.js';

export const dynamic = 'force-dynamic';
export const GET = apiRoute(async ({ pool, hash }) => ({ data: await listRoles(pool, hash) }));

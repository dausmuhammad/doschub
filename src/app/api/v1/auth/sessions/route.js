import { apiRoute } from '@/lib/http/route-handler.js';
import { listSessions } from '@/modules/identity/service/session.js';

export const dynamic = 'force-dynamic';
export const GET = apiRoute(async ({ pool, hash }) => ({ data: await listSessions(pool, hash) }));

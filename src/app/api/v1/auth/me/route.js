import { apiRoute } from '@/lib/http/route-handler.js';
import { identityResponse } from '@/lib/auth/request-context.js';

export const dynamic = 'force-dynamic';
export const GET = apiRoute(async ({ context }) => identityResponse(context), { allowTemporary: true });

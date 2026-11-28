import { randomUUID } from 'node:crypto';
import { getPool } from '@/lib/db/pool.js';
import { checkReadiness } from '@/lib/db/readiness.js';
import { logger } from '@/lib/logger.js';
import { readAuthEnv } from '@/lib/env.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  const requestId = randomUUID();
  const headers = { 'Cache-Control': 'no-store', 'X-Request-Id': requestId };
  try {
    readAuthEnv();
    await checkReadiness(getPool());
    return Response.json({ data: { status: 'ready' } }, { headers });
  } catch {
    logger.warn({ code: 'READINESS_FAILED', request_id: requestId }, 'Application is not ready.');
    return Response.json({ error: { code: 'NOT_READY', message: 'Service unavailable.', request_id: requestId } }, { status: 503, headers });
  }
}

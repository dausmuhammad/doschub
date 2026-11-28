import 'server-only';
import { keyedHash } from '../../../lib/security/tokens.js';

export async function claimAttempt(db, email) {
  await db.query('DELETE FROM public.auth_rate_limits WHERE key IN (SELECT key FROM public.auth_rate_limits WHERE resets_at<now() ORDER BY resets_at LIMIT 100)');
  for (const [key, limit, seconds] of [[keyedHash('login:global'), 100, 60], [keyedHash(`login:${email}`), 5, 900]]) {
    const row = (await db.query(`INSERT INTO public.auth_rate_limits (key,attempts,resets_at) VALUES ($1,1,now()+$2*interval '1 second')
      ON CONFLICT (key) DO UPDATE SET attempts=CASE WHEN auth_rate_limits.resets_at<=now() THEN 1 ELSE LEAST(auth_rate_limits.attempts+1,100001) END,
      resets_at=CASE WHEN auth_rate_limits.resets_at<=now() THEN EXCLUDED.resets_at ELSE auth_rate_limits.resets_at END
      RETURNING attempts, GREATEST(1,ceil(extract(epoch FROM resets_at-clock_timestamp())))::int AS retry_after`, [key, seconds])).rows[0];
    if (row.attempts > limit) return row.retry_after;
  }
  return null;
}
export async function clearAttempts(db, email) { await db.query('DELETE FROM public.auth_rate_limits WHERE key=$1', [keyedHash(`login:${email}`)]); }

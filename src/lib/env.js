import 'server-only';
import { z } from 'zod';

const databaseUrl = z.string().url().refine((value) => {
  try {
    const url = new URL(value);
    return ['postgres:', 'postgresql:'].includes(url.protocol) && url.hostname && url.pathname.length > 1;
  } catch { return false; }
});
const schema = z.object({
  DATABASE_URL: databaseUrl,
  APP_ORIGIN: z.string().url().refine((value) => {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && url.origin === value;
    } catch { return false; }
  }),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export function readEnv(source = process.env) {
  const result = schema.safeParse(source);
  if (!result.success) throw new Error('Invalid application environment. Check required configuration.');
  return result.data;
}

export function readDatabaseUrl(key, source = process.env) {
  const result = databaseUrl.safeParse(source[key]);
  if (!result.success) throw new Error(`Invalid ${key} configuration.`);
  return result.data;
}

export function readAuthEnv(source = process.env) {
  const base = readEnv(source);
  const secret = z.string().min(32).max(256).safeParse(source.SESSION_SECRET);
  const origin = new URL(base.APP_ORIGIN);
  if (!secret.success || (origin.protocol !== 'https:' && origin.hostname !== 'localhost')) {
    throw new Error('Invalid authentication configuration. HTTPS is required outside localhost.');
  }
  return { ...base, SESSION_SECRET: secret.data };
}

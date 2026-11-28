import 'server-only';
import pino from 'pino';

export function createLogger(options = {}, destination) {
  return pino({
    level: process.env.LOG_LEVEL || 'info',
    ...options,
    base: undefined,
    redact: { paths: ['password', 'password_hash', 'token_hash', 'token', 'secret', 'SESSION_SECRET', 'DATABASE_URL', 'temporary_password', 'current_password', 'new_password', 'csrf_token', 'body', 'req.body', 'authorization', 'req.headers.authorization', 'req.headers.cookie'], censor: '[REDACTED]' },
  }, destination);
}

export const logger = createLogger();

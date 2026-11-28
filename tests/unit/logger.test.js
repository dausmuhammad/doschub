import { expect, it } from 'vitest';
import { Writable } from 'node:stream';
import { createLogger } from '../../src/lib/logger.js';

it('redacts secret fields and authorization headers', () => {
  let output = '';
  const destination = new Writable({ write(chunk, encoding, callback) { output += chunk.toString(); callback(); } });
  const logger = createLogger({}, destination);
  logger.info({ password: 'synthetic-password', password_hash:'synthetic-hash', temporary_password:'synthetic-temporary', current_password:'synthetic-current', new_password:'synthetic-new', csrf_token:'synthetic-csrf', SESSION_SECRET:'synthetic-secret', token: 'synthetic-token', DATABASE_URL: 'synthetic-url', req: { body:{password:'synthetic-body'}, headers: { cookie: 'synthetic-cookie', authorization: 'synthetic-auth' } }, code: 'SAFE_CODE' });
  expect(output).not.toContain('synthetic-');
  expect(output).toContain('SAFE_CODE');
});

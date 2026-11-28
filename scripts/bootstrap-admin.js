import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { randomUUID } from 'node:crypto';
import { createPool } from '../src/lib/db/pool.js';
import { readDatabaseUrl } from '../src/lib/env.js';
import { bootstrapAdmin } from '../src/modules/identity/service/accounts.js';
import { validateBootstrapProfile, validateBootstrapPassword, bootstrapFailureMessage } from './lib/bootstrap-input.js';

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error('An interactive terminal is required. Passwords must not be passed as arguments.');
  process.exitCode = 1;
} else {
  let muted = false;
  const output = new Writable({ write(chunk, encoding, callback) { if (!muted) process.stdout.write(chunk); callback(); } });
  output.isTTY = true; output.columns = process.stdout.columns;
  const reader = createInterface({ input: process.stdin, output, terminal: true });
  let pool;
  try {
    const email = await reader.question('Administrator email: ');
    const display_name = await reader.question('Administrator name: ');
    const profile = validateBootstrapProfile(email, display_name);
    process.stdout.write('Password (hidden, 15–128 characters): '); muted = true;
    const password = await reader.question('');
    process.stdout.write('\nConfirm password (hidden): ');
    const confirmation = await reader.question(''); muted = false; process.stdout.write('\n');
    validateBootstrapPassword(password, confirmation);
    pool = createPool(readDatabaseUrl('DATABASE_URL'));
    await bootstrapAdmin(pool, { ...profile, password }, randomUUID());
    console.log('Administrator account created. No credentials were written to a file.');
  } catch (error) {
    console.error(bootstrapFailureMessage(error));
    process.exitCode = 1;
  } finally { muted = false; reader.close(); await pool?.end(); }
}

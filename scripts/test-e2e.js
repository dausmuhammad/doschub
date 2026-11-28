import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { identityFixture, memberFixture } from '../tests/helpers/identity-fixtures.js';

const image = process.env.DOCSHUB_E2E_IMAGE || 'docshub-phase00-app:local';
const ownedContainers = [];
let fixture;
function command(program, args, env = process.env, inherit = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(program, args, { env, stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let output = '';
    if (!inherit) { child.stdout.on('data', value => { output += value; }); child.stderr.on('data', () => {}); }
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve(output.trim()) : reject(new Error(`Test command failed (${program}, exit ${code}).`)));
  });
}
async function instance(port, databaseUrl) {
  const name = `docshub-phase02-test-${randomUUID().replaceAll('-', '')}`;
  const env = { ...process.env, DATABASE_URL: databaseUrl, SESSION_SECRET: randomBytes(32).toString('hex'), APP_ORIGIN: `http://localhost:${port}` };
  // Pass secret values through the child environment, not command-line arguments or files.
  const id = await command('docker', ['create', '--name', name, '--network', process.env.DOCSHUB_E2E_NETWORK || 'docshub-phase00_default', '--publish', `127.0.0.1:${port}:3000`, '--env', 'DATABASE_URL', '--env', 'SESSION_SECRET', '--env', 'APP_ORIGIN', image], env);
  ownedContainers.push(id);
  await command('docker', ['start', id]);
  for (let attempt = 0; attempt < 60; attempt++) {
    try { if ((await fetch(`http://localhost:${port}/api/health`)).ok) return; } catch { /* bounded startup retry */ }
    await delay(500);
  }
  throw new Error('Isolated E2E application did not start.');
}
try {
  fixture = await identityFixture();
  await memberFixture(fixture);
  await memberFixture(fixture, 'password@phase02.invalid');
  await fixture.database.pool.query('UPDATE public.sessions SET revoked_at=now()');
  const url = new URL(fixture.runtimeUrl);
  url.hostname = 'db'; url.port = '5432';
  await instance(3002, url.href);
  await instance(3001, 'postgresql://synthetic:placeholder@127.0.0.1:1/unavailable');
  console.log('Isolated E2E database and application ready. No installation accounts were created.');
  await command(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)], { ...process.env,
    PLAYWRIGHT_BASE_URL: 'http://localhost:3002', NODE_OPTIONS: '--max-old-space-size=512' }, true);
} catch {
  console.error('E2E failed. Review test output and the isolated runtime prerequisites.');
  process.exitCode = 1;
} finally {
  for (const id of ownedContainers.reverse()) {
    try { await command('docker', ['rm', '--force', id]); } catch { console.error('Could not remove an owned E2E container.'); process.exitCode = 1; }
  }
  try { await fixture?.close(); } catch { console.error('Could not remove the isolated E2E database.'); process.exitCode = 1; }
}

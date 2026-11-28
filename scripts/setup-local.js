import { randomBytes } from 'node:crypto';
import { writeFile, readFile, appendFile } from 'node:fs/promises';

const admin = randomBytes(24).toString('hex');
const migration = randomBytes(24).toString('hex');
const runtime = randomBytes(24).toString('hex');
const values = [
  'APP_ORIGIN=http://localhost:3000',
  `POSTGRES_PASSWORD=${admin}`,
  `MIGRATOR_DB_PASSWORD=${migration}`,
  `RUNTIME_DB_PASSWORD=${runtime}`,
  `DATABASE_URL=postgresql://docshub_runtime:${runtime}@localhost:55432/docshub`,
  `MIGRATION_DATABASE_URL=postgresql://docshub_migrator:${migration}@localhost:55432/docshub`,
  `TEST_DATABASE_URL=postgresql://docshub_migrator:${migration}@localhost:55432/docshub_test`,
  'LOG_LEVEL=info',
  `SESSION_SECRET=${randomBytes(32).toString('hex')}`,
];
try {
  await writeFile('.env.local', `${values.join('\n')}\n`, { flag: 'wx', mode: 0o600 });
  console.log('Created .env.local with random local-only credentials.');
} catch (error) {
  if (error.code === 'EEXIST') {
    const existing = await readFile('.env.local', 'utf8');
    if (!/^SESSION_SECRET=.+$/m.test(existing)) {
      if (/^SESSION_SECRET=/m.test(existing)) throw new Error('Configure the existing empty SESSION_SECRET privately.', { cause: error });
      await appendFile('.env.local', `\nSESSION_SECRET=${randomBytes(32).toString('hex')}\n`);
      console.log('Added SESSION_SECRET; existing database credentials preserved.');
    } else console.log('.env.local already exists; preserved.');
  }
  else throw error;
}

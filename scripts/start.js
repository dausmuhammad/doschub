import { cp } from 'node:fs/promises';

// Next standalone output deliberately omits static assets; include them for local start.
await cp('.next/static', '.next/standalone/.next/static', { recursive: true });
await cp('migrations', '.next/standalone/migrations', { recursive: true });
process.env.HOSTNAME = '127.0.0.1';
process.env.PORT ||= '3000';
await import('../.next/standalone/server.js');

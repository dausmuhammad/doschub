import { describe, expect, it } from 'vitest';
import { readDatabaseUrl, readEnv } from '../../src/lib/env.js';

const valid = { DATABASE_URL: 'postgresql://synthetic:placeholder@localhost/test', APP_ORIGIN: 'http://localhost:3000' };
describe('environment boundary', () => {
  it('accepts PostgreSQL configuration and supplies a log default', () => {
    expect(readEnv(valid).LOG_LEVEL).toBe('info');
    expect(readDatabaseUrl('DATABASE_URL', valid)).toBe(valid.DATABASE_URL);
  });
  it.each([{}, { ...valid, DATABASE_URL: 'https://example.invalid/db' }, { ...valid, APP_ORIGIN: 'javascript:alert(1)' }, { ...valid, APP_ORIGIN: 'http://localhost/path' }, { ...valid, LOG_LEVEL: 'unsafe' }])('rejects invalid configuration without disclosing values', (source) => {
    expect(() => readEnv(source)).toThrow('Invalid application environment.');
  });
  it('does not echo an invalid credential', () => {
    expect(() => readDatabaseUrl('DATABASE_URL', { DATABASE_URL: 'sensitive-placeholder' })).toThrow('Invalid DATABASE_URL configuration.');
  });
});

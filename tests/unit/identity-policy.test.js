import { expect, it } from 'vitest';
import { can, SELF_PERMISSIONS, GLOBAL_PERMISSIONS } from '../../src/modules/identity/domain/permission-policy.js';
import { validPassword } from '../../src/modules/identity/domain/password-policy.js';
import { validate } from '../../src/lib/http/response.js';
import { loginSchema, createAccountSchema, updateAccountSchema, listAccountsSchema, passwordSchema } from '../../src/modules/identity/validation/schemas.js';

it('counts Unicode code points and preserves spaces in password policy', () => {
  expect(validPassword('a'.repeat(14))).toBe(false);
  expect(validPassword('a'.repeat(15))).toBe(true);
  expect(validPassword('a'.repeat(128))).toBe(true);
  expect(validPassword('a'.repeat(129))).toBe(false);
  expect(validPassword('😀'.repeat(15))).toBe(true);
  expect(validPassword('😀'.repeat(128))).toBe(true);
  expect(validPassword(' '.repeat(15))).toBe(false);
  expect(validPassword('  keep these spaces  ')).toBe(true);
  expect(validPassword(null)).toBe(false);
});
it('defaults to deny and cannot turn platform roles into a resource bypass', () => {
  const principal = { user: { id: 'actor' }, roles: ['platform_admin'], permissions: [...SELF_PERMISSIONS, ...GLOBAL_PERMISSIONS, 'documents.read'] };
  for (const key of SELF_PERMISSIONS) {
    expect(can(principal, key, { ownerId: 'actor' })).toBe(true);
    expect(can(principal, key, { ownerId: 'someone-else' })).toBe(false);
  }
  for (const key of GLOBAL_PERMISSIONS) expect(can(principal, key)).toBe(true);
  expect(can(principal, 'documents.read', { scope: 'workspace' })).toBe(false);
  expect(can(principal, 'documents.read')).toBe(false);
  expect(can(null, 'users.read')).toBe(false);
  expect(can({ user: { id: 'actor' }, roles: ['platform_admin'] }, 'users.read')).toBe(false);
  expect(can(principal, 'unknown')).toBe(false);
});
it('normalizes identity fields while rejecting client role/actor escalation and invalid pagination', () => {
  expect(validate(loginSchema, { email: ' MEMBER@PHASE02.INVALID ', password: '  keep spaces  ' })).toEqual({ email: 'member@phase02.invalid', password: '  keep spaces  ' });
  expect(() => validate(createAccountSchema, { email: 'a@b.invalid', display_name: 'A', role: 'platform_admin' })).toThrow();
  expect(() => validate(updateAccountSchema, { action: 'activate', actor_id: 'spoof' })).toThrow();
  expect(() => validate(listAccountsSchema, { limit: 101 })).toThrow();
  expect(() => validate(passwordSchema, { current_password: 'old', new_password: 'short' })).toThrow();
});

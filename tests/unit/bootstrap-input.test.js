import { expect, it } from 'vitest';
import { validateBootstrapProfile, validateBootstrapPassword, bootstrapFailureMessage } from '../../scripts/lib/bootstrap-input.js';

it('normalizes the bootstrap profile and identifies invalid fields without echoing input', () => {
  expect(validateBootstrapProfile(' ADMIN@phase02.invalid ', ' Operator ')).toEqual({ email: 'admin@phase02.invalid', display_name: 'Operator' });
  expect(() => validateBootstrapProfile('invalid', 'Operator')).toThrow(expect.objectContaining({ code: 'BOOTSTRAP_EMAIL' }));
  expect(() => validateBootstrapProfile('admin@phase02.invalid', ' ')).toThrow(expect.objectContaining({ code: 'BOOTSTRAP_NAME' }));
});

it('distinguishes password requirements from confirmation mismatch without trimming', () => {
  expect(() => validateBootstrapPassword('x'.repeat(14), 'x'.repeat(14))).toThrow(expect.objectContaining({ code: 'BOOTSTRAP_PASSWORD' }));
  expect(() => validateBootstrapPassword(' '.repeat(15), ' '.repeat(15))).toThrow(expect.objectContaining({ code: 'BOOTSTRAP_PASSWORD' }));
  expect(() => validateBootstrapPassword('x'.repeat(15), 'y'.repeat(15))).toThrow(expect.objectContaining({ code: 'BOOTSTRAP_CONFIRMATION' }));
  expect(validateBootstrapPassword('  preserve spaces  ', '  preserve spaces  ')).toBe('  preserve spaces  ');
});

it('uses only fixed safe diagnostic messages and never emits database detail or submitted secrets', () => {
  for (const code of ['BOOTSTRAP_EMAIL', 'BOOTSTRAP_NAME', 'BOOTSTRAP_PASSWORD', 'BOOTSTRAP_CONFIRMATION', 'BOOTSTRAP_COMPLETE', '23505', '42501', '42P01', '28P01', 'ECONNREFUSED', 'ENOTFOUND', 'INVALID_INPUT', 'unknown']) {
    const message = bootstrapFailureMessage({ code, message: 'private submitted secret', detail: 'private database details' });
    expect(message).not.toContain('private submitted secret');
    expect(message).not.toContain('private database details');
  }
  expect(bootstrapFailureMessage({ code: 'BOOTSTRAP_CONFIRMATION' })).toContain('do not match');
  expect(bootstrapFailureMessage({ code: 'BOOTSTRAP_PASSWORD' })).toContain('15–128');
  expect(bootstrapFailureMessage(null)).toContain('unexpectedly');
});

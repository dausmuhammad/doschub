import { createAccountSchema } from '../../src/modules/identity/validation/schemas.js';
import { validPassword } from '../../src/modules/identity/domain/password-policy.js';

function invalid(code) {
  const error = new Error('Invalid bootstrap input.');
  error.code = code;
  throw error;
}

export function validateBootstrapProfile(email, displayName) {
  const result = createAccountSchema.safeParse({ email, display_name: displayName });
  if (!result.success) {
    if (result.error.issues.some(issue => issue.path[0] === 'email')) invalid('BOOTSTRAP_EMAIL');
    invalid('BOOTSTRAP_NAME');
  }
  return result.data;
}

export function validateBootstrapPassword(password, confirmation) {
  if (!validPassword(password)) invalid('BOOTSTRAP_PASSWORD');
  if (password !== confirmation) invalid('BOOTSTRAP_CONFIRMATION');
  return password;
}

export function bootstrapFailureMessage(error) {
  const messages = {
    BOOTSTRAP_EMAIL: 'Enter a valid email address (maximum 254 characters).',
    BOOTSTRAP_NAME: 'Enter a name containing 1–100 characters.',
    BOOTSTRAP_PASSWORD: 'Password must contain 15–128 characters, at most 512 UTF-8 bytes, and cannot be only whitespace.',
    BOOTSTRAP_CONFIRMATION: 'Passwords do not match. Enter the same password twice.',
    BOOTSTRAP_COMPLETE: 'Bootstrap has already been completed. Sign in with the existing administrator account.',
    '23505': 'That email address is already registered. Use a different email address.',
    '42501': 'Database permission check failed. Check the runtime database grants and migrations.',
    '42P01': 'Identity tables are missing. Run the database migrations first.',
    '28P01': 'Database authentication failed. Check the private DATABASE_URL configuration.',
    ECONNREFUSED: 'Cannot connect to the database. Check that the database service is running.',
    ENOTFOUND: 'Cannot resolve the database host. Check the private DATABASE_URL configuration.',
    INVALID_INPUT: 'Account details do not meet the required format. Check the email, name, and password requirements.',
  };
  return Object.hasOwn(messages, error?.code) ? messages[error.code] : 'Bootstrap failed unexpectedly. No error details or credentials were printed; check the application configuration.';
}

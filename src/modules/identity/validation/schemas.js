import { z } from 'zod';
import { validPassword } from '../domain/password-policy.js';

const email = z.string().trim().toLowerCase().max(254).email();
const name = z.string().trim().min(1).max(100);
const password = z.string().refine(validPassword, 'Use 15–128 characters (maximum 512 UTF-8 bytes).');
export const uuid = z.string().uuid();
export const loginSchema = z.object({ email, password: z.string().min(1).max(512) }).strict();
export const passwordSchema = z.object({ current_password: z.string().min(1).max(512), new_password: password }).strict();
export const createAccountSchema = z.object({ email, display_name: name }).strict();
export const updateAccountSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('update_profile'), email, display_name: name }).strict(),
  z.object({ action: z.literal('activate') }).strict(), z.object({ action: z.literal('deactivate') }).strict(),
  z.object({ action: z.literal('reset_password') }).strict(),
  z.object({ action: z.literal('set_global_roles'), role_ids: z.array(uuid).min(1).max(10).refine(v => new Set(v).size === v.length) }).strict(),
]);
export const listAccountsSchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(20), cursor: uuid.optional() }).strict();
export const emptySchema = z.object({}).strict();

import { z } from 'zod';
export const uuid = z.string().uuid();
const name = z.string().trim().min(1).max(150);
const slug = z.string().min(1).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const email = z.string().trim().toLowerCase().max(254).email();
const roleIds = z.array(uuid).min(1).max(5).refine(v => new Set(v).size === v.length);
const visibility = z.enum(['organization','workspace','restricted']);
const version = z.string().trim().min(1).max(80).nullable();
export const listSchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(20), cursor: uuid.optional(), administration: z.enum(['true']).optional() }).strict();
export const createWorkspaceSchema = z.object({ name, slug, owner_email: email.optional() }).strict();
export const updateWorkspaceSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('update'), name, slug }).strict(),
  z.object({ action: z.literal('set_owner'), owner_id: uuid }).strict(),
  z.object({ action: z.literal('activate') }).strict(), z.object({ action: z.literal('deactivate') }).strict(),
]);
export const addMemberSchema = z.object({ email, role_ids: roleIds }).strict();
export const updateMemberSchema = z.object({ active: z.boolean(), role_ids: roleIds }).strict();
export const createCollectionSchema = z.object({ name, slug, owner_id: uuid, visibility: visibility.default('workspace'), api_version: version.default(null) }).strict();
export const updateCollectionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('update'), name, slug, owner_id: uuid, visibility, api_version: version }).strict(),
  z.object({ action: z.literal('activate') }).strict(), z.object({ action: z.literal('deactivate') }).strict(),
]);
export const grantsSchema = z.object({ user_ids: z.array(uuid).max(100).refine(v => new Set(v).size === v.length) }).strict();

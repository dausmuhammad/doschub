import { expect, it } from 'vitest';
import argon2 from 'argon2';

it('loads the native addon and verifies Argon2id without implementing authentication', async () => {
  const hash = await argon2.hash('synthetic-compatibility-probe', { type: argon2.argon2id });
  expect(hash).toMatch(/^\$argon2id\$/);
  expect(await argon2.verify(hash, 'synthetic-compatibility-probe')).toBe(true);
  expect(await argon2.verify(hash, 'synthetic-wrong-value')).toBe(false);
});

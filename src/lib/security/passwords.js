import 'server-only';
import argon2 from 'argon2';
import { newToken } from './tokens.js';

const options = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 };
export const hashPassword = password => argon2.hash(password, options);
let dummyHash;
export async function verifyPassword(hash, password) {
  try {
    if (!hash) { dummyHash ??= hashPassword(newToken()); hash = await dummyHash; }
    return await argon2.verify(hash, password);
  } catch { return false; }
}

import { execFileSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('retains the server-only guard outside the server condition', () => {
  const args = ['--input-type=module', '-e', "import 'server-only'"];
  expect(() => execFileSync(process.execPath, args, { stdio: 'pipe' })).toThrow();
  expect(() => execFileSync(process.execPath, ['--conditions=react-server', ...args], { stdio: 'pipe' })).not.toThrow();
});

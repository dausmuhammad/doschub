import { expect, it } from 'vitest';
import { cn } from '../../src/lib/utils.js';

it('resolves conflicting Tailwind overrides and conditional class names', () => {
  expect(cn('px-4 text-sm', false, { hidden: false, block: true }, ['px-8'])).toBe('text-sm block px-8');
});

import { test as base, expect } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './identity-data.js';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel('Email', { exact: true }).fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await use(page);
  },
});
export { expect };

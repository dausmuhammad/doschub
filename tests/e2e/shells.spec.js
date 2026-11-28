import { test, expect } from '../helpers/authenticated-test.js';

const surfaces = [
  { path: '/', heading: 'Knowledge, within reach.', surface: 'portal' },
  { path: '/studio', heading: 'Room to shape your knowledge.', surface: 'studio' },
  { path: '/admin', heading: 'A considered foundation.', surface: 'admin' },
];

for (const theme of ['light', 'dark']) {
  for (const width of [320, 768, 1440]) {
    test(`${theme} ${width}px: three shells fit and use local fonts`, async ({ page }) => {
      const errors = [];
      const external = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('request', (request) => { if (new URL(request.url()).origin !== new URL(test.info().project.use.baseURL).origin) external.push(request.url()); });
      await page.addInitScript((value) => localStorage.setItem('docshub-theme', value), theme);
      await page.setViewportSize({ width, height: 1000 });
      for (const surface of surfaces) {
        await page.goto(surface.path);
        await expect(page.getByRole('heading', { level: 1, name: surface.heading, exact: true })).toBeVisible();
        await expect(page.locator('html')).toHaveClass(new RegExp(theme));
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.fonts.check('16px "Inter Variable"'))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.screenshot({ path: `evidence/phase-01/${surface.surface}-${theme}-${width}.png`, fullPage: true });
        if (width === 320) {
          await page.getByRole('button', { name: 'Open navigation' }).click();
          await expect(page.getByRole('dialog')).toBeVisible();
          const focusedInside = await page.getByRole('dialog').evaluate((element) => element.contains(document.activeElement));
          expect(focusedInside).toBe(true);
          for (let index = 0; index < 10; index++) {
            await page.keyboard.press('Tab');
            expect(await page.getByRole('dialog').evaluate((element) => element.contains(document.activeElement))).toBe(true);
          }
          await page.keyboard.press('Escape');
          await expect(page.getByRole('dialog')).toHaveCount(0);
          await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
        }
      }
      expect(errors).toEqual([]);
      expect(external).toEqual([]);
    });
  }
}

test('keyboard skip link and drawer navigation reach real shell routes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Studio', exact: true }).click();
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Room to shape your knowledge.');
});

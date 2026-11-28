import { test, expect } from '../helpers/authenticated-test.js';
import AxeBuilder from '@axe-core/playwright';

for (const theme of ['light', 'dark']) {
  test(`${theme}: all shells and open mobile navigation have no axe violations`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('docshub-theme', value), theme);
    for (const path of ['/', '/studio', '/admin']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      let result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(result.violations).toEqual([]);
      await page.setViewportSize({ width: 320, height: 900 });
      await page.getByRole('button', { name: 'Open navigation' }).click();
      result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(result.violations).toEqual([]);
      await page.keyboard.press('Escape');
    }
  });
}

test('reduced motion and shared spacing tokens are respected', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  // Inspect the actual shared CSS rule without exposing a demo route or fake content.
  const duration = await page.evaluate(() => {
    const element = document.createElement('div');
    element.className = 'ui-skeleton';
    document.body.appendChild(element);
    const value = getComputedStyle(element).animationDuration;
    element.remove();
    return parseFloat(value);
  });
  expect(duration).toBeLessThanOrEqual(0.001);
  await page.evaluate(() => document.documentElement.style.setProperty('--space-4', '20px'));
  expect(await page.locator('#main-content').evaluate((element) => getComputedStyle(element).paddingLeft)).toBe('20px');
});

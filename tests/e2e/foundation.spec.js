import { test, expect } from '../helpers/authenticated-test.js';

test('renders the foundation at supported smoke-test widths', async ({ page }) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Knowledge, within reach.', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `evidence/phase-01/foundation-${width}.png`, fullPage: true });
  }
});

test('reports health and real database readiness with no caching or secrets', async ({ request }) => {
  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  expect(health.headers()['cache-control']).toContain('no-store');
  const ready = await request.get('/api/ready');
  expect(ready.status()).toBe(200);
  expect(await ready.json()).toEqual({ data: { status: 'ready' } });
  expect(ready.headers()['cache-control']).toContain('no-store');
  expect(await ready.text()).not.toMatch(/postgres|password|connection|stack/i);
});

test('does not expose unimplemented business surfaces', async ({ request }) => {
  for (const path of ['/docs', '/api/v1/documents']) {
    expect((await request.get(path)).status()).toBe(404);
  }
  expect((await request.get('/api/v1/workspaces')).status()).toBe(401);
});

test('fails readiness safely when PostgreSQL cannot be reached', async ({ request }) => {
  const response = await request.get('http://127.0.0.1:3001/api/ready');
  expect(response.status()).toBe(503);
  expect(response.headers()['cache-control']).toContain('no-store');
  const body = await response.json();
  expect(body.error.code).toBe('NOT_READY');
  expect(body.error.request_id).toBe(response.headers()['x-request-id']);
  expect(await response.text()).not.toMatch(/postgres|synthetic|placeholder|ECONNREFUSED|stack/i);
  expect((await request.get('http://127.0.0.1:3001/api/health')).status()).toBe(200);
});

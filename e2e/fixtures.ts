import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ resetDb: void }>({
  resetDb: [
    async ({ page }, use) => {
      await page.goto('/cases');
      await expect(page.getByRole('table', { name: 'Cases' })).toBeVisible();
      const status = await page.evaluate(async () => {
        const response = await fetch('/api/test/reset', { method: 'POST' });
        return response.status;
      });
      expect(status).toBe(204);
      await use();
    },
    { auto: true },
  ],
});

export { expect };

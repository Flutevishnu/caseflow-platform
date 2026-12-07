import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { chooseRole } from './screens';

export const test = base.extend<{ resetDb: void, agentPage: Page }>({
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
  agentPage: async ({page}, provide) => {
    await page.goto('/cases');
    await chooseRole(page, 'agent');
    await provide(page);
  }
});

export { expect };

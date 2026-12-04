import { test, expect } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('shows case not found when the API answers 404', async ({ page }) => {
    await page.route('**/api/cases/c-0001', (route) =>
        route.fulfill({
            status: 404,
            contentType: 'application/json',
            body: JSON.stringify({ error: { code: 'not_found', message: 'Case not found' } }),
        }),
    );

    await page.goto('/cases/c-0001');

    await expect(page.getByRole('alert')).toContainText('Case not found');
    await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0);
});

import { test, expect } from './fixtures';
import { chooseRole } from './screens';

test('rolls back and shows an error when saving fails with HTTP 500', async ({ page }) => {
    await page.goto('/cases?status=new');
    const href = await page.getByRole('link', { name: /^CF-/ }).first().getAttribute('href');

    await page.goto(`${href}?mock_fail=500`);
    await chooseRole(page, 'agent');
    await page.getByRole('button', { name: 'Mark in progress' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Could not update the case' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark in progress' })).toBeVisible();
});

test('shows a loading state while the case list is slow', async ({ page }) => {
    await page.goto('/cases?mock_delay=2000');

    await expect(page.getByRole('status', { name: 'Loading cases' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Cases' })).toBeVisible();
    await expect(page.getByRole('status', { name: 'Loading cases' })).toHaveCount(0);
});

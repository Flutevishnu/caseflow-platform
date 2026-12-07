import { test, expect } from './fixtures';
import { chooseRole } from './screens';

test('shows an error and keeps the retry button when the case list fails', async ({ page }) => {
    await page.goto('/cases?mock_fail=500');

    await expect(page.getByRole('alert')).toContainText('Could not load cases');
    await page.getByRole('button', { name: 'Retry' }).click();

    await expect(page.getByRole('alert')).toContainText('Could not load cases');
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('shows the new status at once while a slow save is still running', async ({ page }) => {
    await page.goto('/cases?status=new');
    const href = await page.getByRole('link', { name: /^CF-/ }).first().getAttribute('href');

    await page.goto(`${href}?mock_delay=2000`);
    await chooseRole(page, 'agent');
    await page.getByRole('button', { name: 'Mark in progress' }).click();

    await expect(page.getByRole('button', { name: 'Mark resolved' })).toBeVisible({ timeout: 1000 });
    await expect(page.getByRole('button', { name: 'Mark in progress' })).toHaveCount(0);
});

test('keeps the filter after the page is reloaded', async ({ page }) => {
    await page.goto('/cases');
    await page.getByLabel('Status').selectOption('resolved');
    await expect(page).toHaveURL(/status=resolved/);

    await page.reload();

    await expect(page.getByLabel('Status')).toHaveValue('resolved');
    await expect(page.getByRole('row').nth(1)).toBeVisible();
});

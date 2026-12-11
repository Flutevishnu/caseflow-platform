import { test, expect } from './fixtures';

test('opens a case from the list and goes back with the nav', { tag: '@smoke' },  async ({ page }) => {
    await page.goto('/cases');
    await page.getByRole('link', { name: /^CF-/ }).first().click();

    await expect(page).toHaveURL(/\/cases\/c-\d+$/);
    await expect(page.getByRole('heading', { name: /^Case CF-/ })).toBeVisible();

    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Cases', exact: true }).click();

    await expect(page).toHaveURL(/\/cases$/);
    await expect(page.getByRole('heading', { name: 'Cases', exact: true })).toBeVisible();
});


test('shows the not found page for an unknown URL and links back', async ({ page }) => {
    await page.goto('/nowhere');

    await expect(page.getByRole('heading', { name: 'Page Not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Return to cases' }).click();

    await expect(page).toHaveURL(/\/cases$/);
});

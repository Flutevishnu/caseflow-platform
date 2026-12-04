import { test, expect } from '@playwright/test';

test('shows case not found without retry for an unknown case', async ({ page }) => {
    await page.goto('/cases/awdj');

    await expect(page.getByRole('alert')).toContainText('Case not found');
    await expect(page.getByRole('button', { name: 'Go to cases' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0);
});


test('lets an agent change the status of a case', async ({ page }) => {
    await page.goto('/cases?status=new');
    await page.getByLabel('Role').selectOption('agent');
    await page.getByRole('link', { name: /^CF-/ }).first().click();

    await page.getByRole('button', { name: 'Mark in progress' }).click();

    await expect(page.getByRole('button', { name: 'Mark resolved' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mark in progress' })).toHaveCount(0);
});


test('lets an agent edit the title of a case', async ({ page }) => {
    await page.goto('/cases?status=new');
    await page.getByLabel('Role').selectOption('agent');
    await page.getByRole('link', { name: /^CF-/ }).first().click();

    await page.getByLabel('Title').fill('Edited title xyz');
    await page.getByRole('button', { name: 'Save changes' }).click();

    await page.getByRole('link', { name: 'Cases', exact: true }).click();
    await page.getByLabel('Search').fill('Edited title xyz');

    await expect(page.getByRole('row').nth(1)).toBeVisible();
});
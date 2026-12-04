import { test, expect } from '@playwright/test';

test('shows the case list', async({page}) => {
    await page.goto('/cases');  

    await expect(page.getByRole('heading', {name: 'Cases'})).toBeVisible();
    await expect(page.getByRole('table', {name: 'Cases'})).toBeVisible();
    await expect(page.getByLabel('Search')).toBeVisible();
    await expect(page.getByRole('row').nth(1)).toHaveCount(1);
})

test('does not let a viewer create a case', async ({page}) =>{
    await page.goto('/cases/new');

    await expect(page.getByRole('heading', { name: 'New case' })).toBeVisible();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create case' })).toHaveCount(0);
})

test('lets an agent create a case', async ({ page }) => {
    await page.goto('/cases');
    await page.getByLabel('Role').selectOption('agent');
    await page.getByRole('link', { name: 'New case' }).click();
  
    await page.getByLabel('Title').fill('Testing the create');
    await page.getByLabel('Description').fill('Teting testing testing testing');
    await page.getByLabel('Customer').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Create case' }).click();
  
    await expect(page).toHaveURL(/\/cases\/c-\d+$/);
    await expect(page.getByText('Testing the create')).toBeVisible();
  });

test('shows case not found without retry for an unknown case', async ({ page }) => {
    await page.goto('/cases/awdj');

    await expect(page.getByRole('alert')).toContainText('Case not found');
    await expect(page.getByRole('button', { name: 'Go to cases' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0);
});
import { test, expect } from '@playwright/test';

test('shows validation errors and does not create the case', async ({ page }) => {
    await page.goto('/cases');
    await page.getByLabel('Role').selectOption('agent');
    await page.getByRole('link', { name: 'New case' }).click();

    await page.getByLabel('Title').fill('abc');
    await page.getByRole('button', { name: 'Create case' }).click();

    await expect(page.getByLabel('Title')).toHaveAccessibleDescription('Enter at least 5 characters');
    await expect(page.getByLabel('Customer')).toHaveAccessibleDescription('Choose a customer');
    await expect(page).toHaveURL(/\/cases\/new$/);
});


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




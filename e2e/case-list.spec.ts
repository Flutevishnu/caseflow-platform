import { test, expect } from './fixtures';

test.describe('Case List Page', () => {
    test('shows the case list', { tag: '@smoke'}, async({page}) => {
        await page.goto('/cases');  
    
        await expect(page.getByRole('heading', {name: 'Cases'})).toBeVisible();
        await expect(page.getByRole('table', {name: 'Cases'})).toBeVisible();
        await expect(page.getByLabel('Search')).toBeVisible();
        await expect(page.getByRole('row').nth(1)).toHaveCount(1);
    })
    
    test('filters the case list by status', async ({ page }) => {
        await page.goto('/cases');
        await page.getByLabel('Status').selectOption('new');
    
        await expect(page).toHaveURL(/status=new/);
        await expect(page.getByLabel('Status')).toHaveValue('new');
    });
    
    test('searches the case list', async ({ page }) => {
        await page.goto('/cases');
        await page.getByLabel('Search').fill('zzzzzz');
    
        await expect(page).toHaveURL(/q=zzzzzz/);
        await expect(page.getByRole('row')).toHaveCount(1);
    });    
})

import { test, expect } from './fixtures';
import { openFirstNewCase } from './screens';


test.describe("Case Detail Page", () => {
    test('shows case not found without retry for an unknown case', { tag: '@smoke' },  async ({ page }) => {
        await page.goto('/cases/awdj');
    
        await expect(page.getByRole('alert')).toContainText('Case not found');
        await expect(page.getByRole('button', { name: 'Go to cases' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Retry' })).toHaveCount(0);
    });
    
    
    test('lets an agent change the status of a case', async ({ agentPage }) => {
        await openFirstNewCase(agentPage);
    
        await agentPage.getByRole('button', { name: 'Mark in progress' }).click();
    
        await expect(agentPage.getByRole('button', { name: 'Mark resolved' })).toBeVisible();
        await expect(agentPage.getByRole('button', { name: 'Mark in progress' })).toHaveCount(0);
    });
    
    
    test('lets an agent edit the title of a case', async ({ agentPage }) => {
        await openFirstNewCase(agentPage);
    
        await agentPage.getByLabel('Title').fill('Edited title xyz');
        await agentPage.getByRole('button', { name: 'Save changes' }).click();
    
        await agentPage.getByRole('link', { name: 'Cases', exact: true }).click();
        await agentPage.getByLabel('Search').fill('Edited title xyz');
    
        await expect(agentPage.getByRole('row').nth(1)).toBeVisible();
    });
})

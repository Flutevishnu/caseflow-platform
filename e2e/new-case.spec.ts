import { test, expect } from './fixtures';
import { openNewCaseForm } from './screens';


test.describe('New Case Page', () => {
    test('shows validation errors and does not create the case', async ({ agentPage }) => {
        await openNewCaseForm(agentPage);
    
        await agentPage.getByLabel('Title').fill('abc');
        await agentPage.getByRole('button', { name: 'Create case' }).click();
    
        await expect(agentPage.getByLabel('Title')).toHaveAccessibleDescription('Enter at least 5 characters');
        await expect(agentPage.getByLabel('Customer')).toHaveAccessibleDescription('Choose a customer');
        await expect(agentPage).toHaveURL(/\/cases\/new$/);
    });
    
    
    test('does not let a viewer create a case', async ({page}) =>{
        await page.goto('/cases/new');
    
        await expect(page.getByRole('heading', { name: 'New case' })).toBeVisible();
        await expect(page.getByRole('alert')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Create case' })).toHaveCount(0);
    })
    
    test('lets an agent create a case', async ({ agentPage }) => {
        await openNewCaseForm(agentPage);
      
        await agentPage.getByLabel('Title').fill('Testing the create');
        await agentPage.getByLabel('Description').fill('Teting testing testing testing');
        await agentPage.getByLabel('Customer').selectOption({ index: 1 });
        await agentPage.getByRole('button', { name: 'Create case' }).click();
      
        await expect(agentPage).toHaveURL(/\/cases\/c-\d+$/);
        await expect(agentPage.getByText('Testing the create')).toBeVisible();
    });

    test('lets an agent create a case with the keyboard only', async ({ agentPage }) => {
        await agentPage.getByRole('link', { name: 'New case' }).focus();
        await agentPage.keyboard.press('Enter');

        await agentPage.getByLabel('Title').focus();
        await agentPage.keyboard.type('Keyboard only case');
        await agentPage.keyboard.press('Tab');
        await expect(agentPage.getByLabel('Description')).toBeFocused();
        await agentPage.keyboard.type('Created without a mouse');
        await agentPage.keyboard.press('Tab');
        await expect(agentPage.getByLabel('Priority')).toBeFocused();
        await agentPage.keyboard.press('Tab');
        await expect(agentPage.getByLabel('Category')).toBeFocused();
        await agentPage.keyboard.press('Tab');
        await expect(agentPage.getByLabel('Customer')).toBeFocused();
        await agentPage.keyboard.type('Acme');
        await agentPage.keyboard.press('Tab');
        await expect(agentPage.getByRole('button', { name: 'Create case' })).toBeFocused();
        await agentPage.keyboard.press('Enter');

        await expect(agentPage).toHaveURL(/\/cases\/c-\d+$/);
        await expect(agentPage.getByRole('heading', { name: /^Case CF-/ })).toBeVisible();
    });
})

import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';
import { chooseRole, openFirstEscalatedCase, openFirstNewCase, openFirstResolvedCase, openNewCaseForm } from './screens';

const ROLES = ['viewer', 'agent', 'admin'] as const;

test.describe('Accessibility scans', () => {
    test('case list has no automatically detectable violations', async ({ page }) => {
        await page.goto('/cases');
        await expect(page.getByRole('table', { name: 'Cases' })).toBeVisible();

        const results = await new AxeBuilder({ page }).analyze();

        expect(results.violations).toEqual([]);
    });

    for (const role of ROLES) {
        test(`new case page has no automatically detectable violations for a ${role}`, async ({ page }) => {
            await chooseRole(page, role);
            await openNewCaseForm(page);
            await expect(page.getByRole('heading', { name: 'New case' })).toBeVisible();

            const results = await new AxeBuilder({ page }).analyze();

            expect(results.violations).toEqual([]);
        });

        test(`case detail has no automatically detectable violations for a ${role}`, async ({ page }) => {
            await chooseRole(page, role);
            await openFirstNewCase(page);
            await expect(page.getByRole('heading', { name: /^Case CF-/ })).toBeVisible();

            const results = await new AxeBuilder({ page }).analyze();

            expect(results.violations).toEqual([]);
        });
    }

    test('case detail has no automatically detectable violations for an admin on a resolved case', async ({ page }) => {
        await chooseRole(page, 'admin');
        await openFirstResolvedCase(page);
        await expect(page.getByRole('button', { name: 'Close case' })).toBeVisible();

        const results = await new AxeBuilder({ page }).analyze();

        expect(results.violations).toEqual([]);
    });

    test('case detail has no automatically detectable violations for an admin on an escalated case', async ({ page }) => {
        await chooseRole(page, 'admin');
        await openFirstEscalatedCase(page);
        await expect(page.getByRole('button', { name: 'De-escalate' })).toBeVisible();

        const results = await new AxeBuilder({ page }).analyze();

        expect(results.violations).toEqual([]);
    });

    test('not found page has no automatically detectable violations', async ({ page }) => {
        await page.goto('/nowhere');
        await expect(page.getByRole('heading', { name: 'Page Not found' })).toBeVisible();

        const results = await new AxeBuilder({ page }).analyze();

        expect(results.violations).toEqual([]);
    });
});

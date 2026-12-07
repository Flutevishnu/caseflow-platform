import type { Page } from '@playwright/test';

type Role = 'viewer' | 'agent' | 'admin';

export async function chooseRole(page: Page, role: Role) {
    await page.getByLabel('Role').selectOption(role);
}

export async function openNewCaseForm(page: Page) {
    await page.getByRole('link', { name: 'New case' }).click();
}

export async function openFirstNewCase(page: Page) {
    await page.getByLabel('Status').selectOption('new');
    await page.getByRole('link', { name: /^CF-/ }).first().click();
}

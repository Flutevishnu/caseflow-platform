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

export async function openFirstResolvedCase(page: Page) {
    await page.getByLabel('Status').selectOption('resolved');
    await page.getByRole('row').filter({ hasText: 'resolved' }).first().getByRole('link', { name: /^CF-/ }).click();
}

export async function openFirstEscalatedCase(page: Page) {
    await page.getByRole('row').filter({ hasText: 'Escalated' }).first().getByRole('link', { name: /^CF-/ }).click();
}

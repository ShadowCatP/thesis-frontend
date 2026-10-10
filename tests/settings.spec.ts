import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByLabel('Email').fill('test@gmail.com');
  await page.getByLabel('Password').fill('12345678');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(
    page.getByRole('button', { name: 'Open user menu' }),
  ).toBeVisible();
}

async function openUserMenu(page: Page) {
  await page.getByRole('button', { name: 'Open user menu' }).click();
}

test.describe('authenticated user', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('can view user menu actions', async ({ page }) => {
    await openUserMenu(page);

    await expect(
      page.getByRole('menuitem', { name: 'Settings' }),
    ).toBeVisible();
    await expect(
      page.getByRole('menuitem', { name: 'My Channel' }),
    ).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
  });

  test('can navigate settings sections', async ({ page }) => {
    await openUserMenu(page);
    await page.getByRole('menuitem', { name: 'Settings' }).click();

    await expect(page.getByRole('link', { name: 'Profile' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Channel' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Stream' })).toBeVisible();

    await expect(page.getByLabel('Username')).toBeVisible();
    await expect(page.getByText('Name color')).toBeVisible();
    await expect(
      page.getByText('Your message will look like this:'),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Channel' }).click();
    await expect(page.getByLabel('Stream key')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rotate' })).toBeVisible();

    await page.getByRole('link', { name: 'Stream' }).click();
    await expect(page.getByLabel('Title')).toBeVisible();
    await expect(page.getByLabel('Category')).toBeVisible();
    await expect(page.getByText('Moderators')).toBeVisible();
    await expect(page.getByPlaceholder('Username')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();
  });
});

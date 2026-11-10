import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const apiBaseUrl = process.env.API_URL ?? 'http://localhost:3000/api';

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

test('user can update stream title', async ({ page }) => {
  const uniqueId = randomUUID().replaceAll('-', '');
  const credentials = {
    username: `stream_${uniqueId}`,
    email: `stream_${uniqueId}@example.com`,
    password: '12345678',
  };

  const registrationResponse = await page.request.post(
    `${apiBaseUrl}/auth/register`,
    { data: credentials },
  );
  expect(registrationResponse.status()).toBe(204);

  try {
    await page.goto('/settings/stream');
    await expect(page.getByLabel('Title')).toBeVisible();

    const title = `E2E stream ${uniqueId}`;
    await page.getByLabel('Title').fill(title);

    const updateResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/streams/') &&
        response.request().method() === 'PATCH',
    );
    await page.getByRole('button', { name: 'Save' }).click();
    expect((await updateResponse).ok()).toBe(true);

    await page.reload();
    await expect(page.getByLabel('Title')).toHaveValue(title);
  } finally {
    const deleteResponse = await page.request.delete(`${apiBaseUrl}/users/me`);
    expect(deleteResponse.status()).toBe(200);
  }
});

test.describe('user settings navigation', () => {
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

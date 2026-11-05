import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const apiBaseUrl = process.env.API_URL ?? 'http://localhost:3000/api';

test('user can register', async ({ page }) => {
  const uniqueId = randomUUID().replaceAll('-', '');
  const credentials = {
    username: `registration_${uniqueId}`,
    email: `registration_${uniqueId}@example.com`,
    password: '12345678',
  };
  let userCreated = false;

  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.getByRole('link', { name: 'Create one' }).click();

    await page.getByLabel('Username').fill(credentials.username);
    await page.getByLabel('Email').fill(credentials.email);
    await page.getByLabel('Password').fill(credentials.password);

    const registrationResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith('/auth/register') &&
        response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Register' }).click();
    userCreated = (await registrationResponse).ok();

    await expect(page).toHaveURL('/');
    await expect(
      page.getByRole('button', { name: 'Open user menu' }),
    ).toBeVisible();
  } finally {
    if (userCreated) {
      const deleteResponse = await page.request.delete(
        `${apiBaseUrl}/users/me`,
      );
      expect(deleteResponse.status()).toBe(200);
    }
  }
});

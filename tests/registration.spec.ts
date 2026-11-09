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

test('registration validates email format', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByRole('link', { name: 'Create one' }).click();

  await page.getByLabel('Username').fill('valid_username');
  await page.getByLabel('Email').fill('invalid-email');
  await page.getByLabel('Password').fill('12345678');
  await page.getByRole('button', { name: 'Register' }).click();

  await expect(page.getByTestId('email-error')).toHaveText(/valid email/i);
});

test('registration validates password length', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByRole('link', { name: 'Create one' }).click();

  await page.getByLabel('Username').fill('valid_username');
  await page.getByLabel('Email').fill('valid@example.com');
  await page.getByLabel('Password').fill('short');
  await page.getByRole('button', { name: 'Register' }).click();

  await expect(page.getByTestId('password-error')).toHaveText(
    /at least 8 characters/i,
  );
});

import { expect, test } from '@playwright/test';

test('logs in both roles, restores on refresh and restricts role routes', async ({ page }) => {
  await page.goto('/admin/overview');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email address', { exact: true }).fill('responden@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('wrongpassword');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByLabel('Remember me').check();
  await page.getByLabel('Password', { exact: true }).press('Enter');
  await expect(page).toHaveURL(/\/app\/home$/);
  await expect(page.getByText('Halo, Responden Contoh 1.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Halo, Responden Contoh 1.')).toBeVisible();
  await page.goto('/admin/results');
  await expect(page).toHaveURL(/\/app\/home$/);
  await page.goto('/register');
  await expect(page).toHaveURL(/\/app\/home$/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sehat-bersama:session') ?? 'null'))).toEqual({
    userId: 'respondent-1',
  });
  await page.getByRole('tab', { name: 'Profil', exact: true }).click();
  await page.getByRole('button', { name: 'Keluar', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email address', { exact: true }).fill('admin@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/overview$/);
  await page.reload();
  await expect(page.getByText('Anda masuk sebagai admin.')).toBeVisible();
  await page.goto('/app/materials');
  await expect(page).toHaveURL(/\/admin\/overview$/);
  expect(await page.evaluate(() => localStorage.getItem('sehat-bersama:session'))).toBeNull();
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('sehat-bersama:session') ?? 'null'))).toEqual({
    userId: 'admin-1',
  });
});

test('registers, validates confirmation and logs in the new account', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Name', { exact: true }).fill('Responden Baru');
  await page.getByLabel('Email address', { exact: true }).fill('baru@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('newpass123');
  await page.getByLabel('Confirm Password', { exact: true }).fill('different123');
  await page.getByRole('button', { name: 'Create Account', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Passwords do not match.');
  await page.getByLabel('Confirm Password', { exact: true }).fill('newpass123');
  await page.getByRole('button', { name: 'Create Account', exact: true }).click();
  await expect(page).toHaveURL(/\/login\?registered=1$/);
  await expect(page.getByRole('status')).toHaveText('Account created. Log in to continue.');
  await page.getByLabel('Email address', { exact: true }).fill('baru@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('newpass123');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/home$/);
  await expect(page.getByText('Halo, Responden Baru.')).toBeVisible();
});

test('provides neutral recovery feedback and a not-found page', async ({ page }) => {
  await page.goto('/forgot-password');
  await page.getByLabel('Email address', { exact: true }).fill('absent@demo.test');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('If an account exists for this email');
  await expect(page.getByRole('status')).toContainText('no email is sent');
  await page.goto('/unknown-page');
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
});

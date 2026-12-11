import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email = 'peserta@example.test') {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Google', exact: true }).click();
  await page.getByLabel('Account email').fill(email);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.locator('.v3-header h1')).toBeVisible();
}

test('five tabs, responsive media, gates, and pretest submission', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await expect(page.getByText(/preview|test mode/i)).toHaveCount(0);
  await page.screenshot({ path: 'test-results/client-login-mobile.png', fullPage: true });
  await login(page);
  const tabs = page.locator('ion-tab-bar');
  await expect(tabs.locator('ion-tab-button')).toHaveCount(5);
  for (const label of ['Beranda', 'Tahapan', 'Materi', 'Hasil', 'Akun']) {
    await tabs.locator('ion-tab-button').filter({ hasText: label }).click();
    await expect(page.locator('.v3-header h1').filter({ visible: true }).last()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.goto('/app/posttest');
  await expect(page.getByRole('heading', { name: 'Selesaikan langkah sebelumnya' })).toBeVisible();
  await page.goto('/app/pretest');
  await page.getByRole('button', { name: 'Mulai pretest' }).click();
  for (const answer of ['Meningkatkan pemahaman', 'Skenario fiktif', 'Dapat dipelajari kembali']) {
    await page.getByRole('radio', { name: new RegExp(answer) }).check();
    const next = page.getByRole('button', { name: 'Berikutnya' });
    if (await next.count()) await next.click();
  }
  await page.getByRole('button', { name: 'Kirim jawaban' }).click();
  await page.locator('ion-alert button').filter({ hasText: 'Kirim jawaban' }).click();
  await expect(page.getByRole('heading', { name: 'Pretest selesai' })).toBeVisible();
  await page.getByRole('link', { name: 'Mulai belajar' }).click();
  await expect(page.getByRole('heading', { name: 'Materi', exact: true })).toBeVisible();
  await page.getByRole('link').filter({ hasText: 'Modul interaktif' }).filter({ hasText: 'Buka materi' }).click();
  await expect(page.getByRole('heading', { name: 'Daftar isi' })).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Berikutnya' }).click();
  await page.getByRole('button', { name: 'Selesai membaca' }).click();
  await page
    .locator('ion-alert button')
    .filter({ hasText: /^Selesai$/ })
    .click();
  await expect(page.getByRole('button', { name: 'Sudah selesai' })).toBeDisabled();
  await page.getByRole('link', { name: 'Semua materi' }).click();
  await page.getByRole('link').filter({ hasText: 'E-poster' }).filter({ hasText: 'Buka materi' }).click();
  await expect(page.getByRole('heading', { name: 'E-poster belum tersedia' })).toBeVisible();
  await page.goto('/app/home');
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('.v3-hero')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/client-home-${width}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test('dummy admin allowlist, readiness scheduling and CSV download', async ({ page }) => {
  await login(page, 'admin@gmail.com');
  await expect(page).toHaveURL(/\/admin\/overview$/);
  await page.setViewportSize({ width: 360, height: 800 });
  const tabs = page.locator('ion-tab-bar');
  await expect(tabs.locator('ion-tab-button')).toHaveCount(4);
  await tabs.locator('ion-tab-button').filter({ hasText: 'Data Pengguna' }).click();
  await page.getByLabel('Cari peserta').fill('Rina');
  await page.getByRole('button', { name: 'Lihat detail' }).click();
  await page.getByLabel('Tanggal dan waktu WIB').fill('2027-01-18T09:00');
  await page.getByRole('button', { name: 'Simpan jadwal' }).click();
  await expect(page.getByText('Jadwal posttest diperbarui.')).toBeVisible();
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();
  await page.getByLabel('Cari peserta').fill('Siti');
  await page.getByRole('button', { name: 'Lihat detail' }).click();
  await expect(page.getByRole('button', { name: 'Simpan jadwal' })).toBeDisabled();
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();
  await tabs.locator('ion-tab-button').filter({ hasText: 'Ekspor Data' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh data CSV' }).click();
  expect((await download).suggestedFilename()).toBe('data-pembelajaran.csv');
  await page.goto('/admin/results');
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole('heading', { name: 'Hasil Tes', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/client-admin-${width}.png`, fullPage: true });
  }
});

test('respondent cannot open admin pages and dummy login is keyboard accessible', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Google', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.getByLabel('Account email').fill('admin@gmail.com.evil.test');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/app\/home$/);
  await page.goto('/admin/overview');
  await expect(page).toHaveURL(/\/app\/home$/);
});

test('posttest becomes available after an admin schedule and completed state survives tab changes', async ({
  page,
}) => {
  await login(page, 'admin@gmail.com');
  await page.locator('ion-tab-button').filter({ hasText: 'Data Pengguna' }).click();
  await page.getByLabel('Cari peserta').fill('Rina');
  await page.getByRole('button', { name: 'Lihat detail' }).click();
  await page.getByLabel('Tanggal dan waktu WIB').fill('2026-01-18T09:00');
  await page.getByRole('button', { name: 'Simpan jadwal' }).click();
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();
  await page.locator('.v3-admin-identity').getByRole('button', { name: 'Keluar' }).click();
  await page
    .locator('ion-alert button')
    .filter({ hasText: /^Keluar$/ })
    .click();
  await page.getByRole('button', { name: 'Google', exact: true }).click();
  await page.getByLabel('Account email').fill('rina@example.test');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.locator('ion-tab-button').filter({ hasText: 'Tahapan' }).click();
  await page.getByRole('link', { name: 'Buka tahap' }).last().click();
  await page.getByRole('button', { name: 'Mulai posttest' }).click();
  for (const answer of ['Meningkatkan pemahaman', 'Skenario fiktif', 'Dapat dipelajari kembali']) {
    await page.getByRole('radio', { name: new RegExp(answer) }).check();
    const next = page.getByRole('button', { name: 'Berikutnya' });
    if (await next.count()) await next.click();
  }
  await page.getByRole('button', { name: 'Kirim jawaban' }).click();
  await page.locator('ion-alert button').filter({ hasText: 'Kirim jawaban' }).click();
  await page.getByRole('link', { name: 'Lihat hasil' }).click();
  await expect(page.getByRole('heading', { name: 'Terima kasih sudah bertumbuh bersama.' })).toBeVisible();
  await page.getByRole('link', { name: 'Pelajari materi kembali' }).click();
  await expect(page.getByRole('heading', { name: 'Materi', exact: true })).toBeVisible();
});

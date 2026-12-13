import { expect, test, type Page } from '@playwright/test';

async function login(page: Page, email: string) {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await page.getByLabel('Email akun', { exact: true }).fill(email);
  await page.getByRole('button', { name: 'Lanjutkan', exact: true }).click();
  await expect(page.locator('.v3-header h1, .v3-admin-page-heading h1').last()).toBeVisible();
}
async function logout(page: Page) {
  const control = page.url().includes('/admin/')
    ? page.locator('.admin-topbar')
    : page.locator('.ion-page:not(.ion-page-hidden) footer');
  await control.getByRole('button', { name: 'Keluar', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Keluar', exact: true }).click();
  await expect(page).toHaveURL(/login$/);
}
async function assessment(page: Page, type: 'pretest' | 'posttest') {
  await page.goto('/app/' + type);
  await page.getByRole('button', { name: 'Mulai ' + type, exact: true }).click();
  for (let index = 0; index < 10; index++) {
    await page.getByRole('radio').first().check();
    if (index < 9)
      await page.getByRole('button', { name: 'Berikutnya', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: type === 'pretest' ? 'Pretest selesai' : 'Posttest selesai' }),
  ).toBeVisible();
}
test('participant journey, admin schedule, results and export through current UI (demo)', async ({ page }) => {
  test.setTimeout(120000);
  page.setDefaultTimeout(15000);
  const email = 'journey@example.test';
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await login(page, email);
  await expect(page).toHaveURL(new RegExp('/app/home$'));
  await page.goto('/admin/overview');
  await expect(page).toHaveURL(new RegExp('/app/home$'));
  await page.goto('/app/materials/video');
  await expect(page.getByRole('heading', { name: 'Materi akan segera terbuka' })).toBeVisible();
  await assessment(page, 'pretest');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Pretest selesai' })).toBeVisible();
  await page.goto('/app/materials/module');
  const frame = page.frameLocator('.v3-flipbook-frame');
  await expect(page.getByRole('button', { name: 'Daftar isi', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Daftar isi', exact: true }).click();
  await frame.locator('[data-go="16"]').click();
  const complete = page.getByRole('button', { name: 'Konfirmasi selesai membaca', exact: true });
  await expect(complete).toBeEnabled();
  await complete.click();
  await page.locator('ion-alert').getByRole('button', { name: 'Konfirmasi selesai', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sudah selesai', exact: true })).toBeDisabled();
  await page.goto('/app/materials/video');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Konfirmasi selesai', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Konfirmasi selesai', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sudah selesai', exact: true })).toBeDisabled();
  await page.goto('/app/materials/poster');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Konfirmasi tinjauan dummy', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Konfirmasi dummy', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Dummy sudah ditinjau', exact: true })).toBeDisabled();
  await page.goto('/app/simulation');
  await page.getByRole('button', { name: 'Lewati simulasi', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Lewati', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pilihan Anda sudah dicatat.' })).toBeVisible();
  await page.goto('/app/posttest');
  await expect(page.getByRole('heading', { name: 'Jadwal belum ditentukan' })).toBeVisible();
  await logout(page);
  await login(page, 'admin@gmail.com');
  await page.goto('/admin/overview');
  await page.getByRole('searchbox', { name: /Cari peserta/ }).fill(email);
  await page.getByRole('button', { name: /^Atur jadwal posttest untuk / }).click();
  await page.getByLabel('Tanggal dan waktu WIB', { exact: true }).fill('2026-01-18T09:00');
  await page.getByRole('button', { name: 'Simpan jadwal', exact: true }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Terbitkan', exact: true }).click();
  await expect(page.getByText('Jadwal posttest tersimpan.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();
  await expect(page.locator('ion-modal.show-modal')).toHaveCount(0);
  await logout(page);
  await login(page, email);
  await assessment(page, 'posttest');
  await page.goto('/app/results');
  await expect(page.locator('.score-ring strong')).toHaveText(['30', '30']);
  await expect(page.locator('.score-review article')).toHaveCount(7);
  await page.goto('/app/account');
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await logout(page);
  await login(page, 'admin@gmail.com');
  await page.goto('/admin/results');
  await page.getByRole('searchbox', { name: /Cari peserta/ }).fill(email);
  await page.getByRole('button', { name: 'Lihat hasil', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Perubahan skor', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();
  await page.goto('/admin/export');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh data CSV', exact: true }).click();
  expect((await downloaded).suggestedFilename()).toBe('tamara-data-development.csv');
  expect(errors).toEqual([]);
});

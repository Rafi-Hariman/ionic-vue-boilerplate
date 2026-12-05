import { expect, test, type Page } from '@playwright/test';

import type { MockDatabase } from '../../src/services/mock/database';
import { demoMaterials, demoSurveys, demoUsers } from '../../src/services/mock/seed';

async function seed(page: Page, unlocked = true): Promise<void> {
  const db: MockDatabase = {
    version: 1,
    users: demoUsers,
    credentials: [],
    materials: demoMaterials,
    surveys: demoSurveys,
    submissions: unlocked
      ? [
          {
            id: 'pre-complete',
            userId: 'respondent-1',
            surveyId: 'pretest',
            answers: { 'pretest-q1': 'false' },
            score: 100,
            submittedAt: '2026-12-05T00:00:00Z',
          },
        ]
      : [],
    progress: [],
  };
  await page.addInitScript((data) => {
    if (!localStorage.getItem('sehat-bersama:mock-db'))
      localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
    if (!sessionStorage.getItem('sehat-bersama:session'))
      sessionStorage.setItem('sehat-bersama:session', JSON.stringify({ userId: 'respondent-1' }));
  }, db);
}

test('locks material cards and direct detail access until pre-test is completed', async ({ page }) => {
  await seed(page, false);
  await page.goto('/app/home');
  await expect(page.getByRole('heading', { name: 'Mulai dari pre-test' })).toBeVisible();
  await page.getByRole('tab', { name: 'Materi', exact: true }).click();
  await expect(page.getByText('Materi masih terkunci')).toBeVisible();
  await expect(page.locator('.material-card:visible')).toHaveCount(4);
  for (const card of await page.locator('.material-card:visible').all()) await expect(card).toBeDisabled();
  await page.goto('/app/materials/material-1');
  await expect(page.getByRole('alert')).toContainText('Selesaikan pre-test terlebih dahulu.');
  await expect(page.getByRole('button', { name: 'Tandai selesai' })).toHaveCount(0);
});

test('filters materials and persists completion across pages, detail routes and refresh', async ({ page }) => {
  await seed(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/app/materials');
  await expect(page.locator('.material-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Gizi', exact: true }).click();
  await expect(page.locator('.material-card')).toHaveCount(1);
  await page.getByLabel('Cari materi', { exact: true }).fill('tidak ada');
  await expect(page.getByText('Tidak ada materi yang cocok dengan pencarian Anda.')).toBeVisible();
  await page.getByRole('button', { name: 'Hapus filter', exact: true }).click();
  await expect(page.locator('.material-card')).toHaveCount(4);
  await page.getByLabel('Cari materi', { exact: true }).fill('KEBIASAAN');
  await page.locator('.material-card').click();
  await expect(page).toHaveURL(/\/app\/materials\/material-1$/);
  await expect(page.getByRole('heading', { name: demoMaterials[0]!.title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tandai selesai', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Progres Anda tersimpan.');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Materi selesai', exact: true })).toBeDisabled();
  await page.getByRole('link', { name: 'Kembali ke daftar materi' }).click();
  await expect(page.getByText('1 dari 4 materi selesai', { exact: true })).toBeVisible();
  await page.locator('.material-card').filter({ hasText: demoMaterials[1]!.title }).click();
  await expect(page.getByRole('heading', { name: demoMaterials[1]!.title, exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tandai selesai', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Tandai selesai', exact: true }).click();
  await page.getByRole('tab', { name: 'Beranda', exact: true }).click();
  await expect(page.getByText('2/4 materi', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: demoMaterials[2]!.title, exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Profil', exact: true }).click();
  await expect(page.getByText('responden@demo.test', { exact: true })).toBeVisible();
  await expect(page.getByText('Belum tercatat', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('shows recoverable data errors and empty material state', async ({ page }) => {
  await seed(page);
  await page.goto('/app/materials');
  await expect(page.locator('.material-card')).toHaveCount(4);
  const original = await page.evaluate(() => localStorage.getItem('sehat-bersama:mock-db'));
  await page.evaluate(() => localStorage.setItem('sehat-bersama:mock-db', '{}'));
  await page.getByRole('tab', { name: 'Beranda', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Data mock tidak valid.');
  await page.evaluate((value) => localStorage.setItem('sehat-bersama:mock-db', value!), original);
  await page.getByRole('button', { name: 'Coba lagi' }).click();
  await expect(page.getByRole('heading', { name: 'Perjalanan Anda' })).toBeVisible();
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase;
    data.materials = [];
    localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
  });
  await page.getByRole('tab', { name: 'Materi', exact: true }).click();
  await expect(
    page
      .locator('.respondent-page')
      .filter({ has: page.getByRole('heading', { name: 'Materi', exact: true }) })
      .getByText('Belum ada materi yang tersedia.'),
  ).toBeVisible();
});

test('respondent pages fit mobile, tablet and desktop and missing details can be retried', async ({ page }) => {
  await seed(page);
  for (const path of ['/app/home', '/app/materials', '/app/materials/material-1', '/app/profile']) {
    await page.goto(path);
    await expect(page.locator('.respondent-page:visible h1')).toBeVisible();
    await expect(page.locator('.respondent-page:visible ion-skeleton-text')).toHaveCount(0);
    for (const width of [360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page
          .locator('.respondent-page:visible')
          .evaluate((element) => element.scrollWidth <= element.clientWidth),
      ).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.goto('/app/materials/missing');
  await expect(page.getByRole('alert')).toContainText('Materi tidak ditemukan.');
  await page.getByRole('button', { name: 'Coba lagi' }).click();
  await expect(page.getByRole('alert')).toContainText('Materi tidak ditemukan.');
});

test('loads video only on request and allows retry after a failed progress write', async ({ page }) => {
  await seed(page);
  await page.goto('/app/materials');
  await expect(page.locator('.material-card')).toHaveCount(4);
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase;
    data.materials[0]!.videoUrl = 'https://www.youtube.com/embed/demo-video';
    localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
  });
  await page.route('https://www.youtube-nocookie.com/embed/demo-video', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<p>Video contoh</p>' }),
  );
  await page.goto('/app/materials/material-1');
  await expect(page.getByRole('button', { name: 'Putar video materi' })).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: 'Putar video materi' }).click();
  await expect(page.locator('iframe')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/demo-video');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let failOnce = true;
    Storage.prototype.setItem = function (key: string, value: string): void {
      if (key === 'sehat-bersama:mock-db' && failOnce) {
        failOnce = false;
        throw new Error('Storage full');
      }
      original.call(this, key, value);
    };
  });
  await page.getByRole('button', { name: 'Tandai selesai', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await expect(page.getByRole('button', { name: 'Tandai selesai', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Tandai selesai', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Materi selesai', exact: true })).toBeDisabled();
  await page.getByRole('tab', { name: 'Beranda', exact: true }).click();
  await expect(page.getByText('1/4 materi', { exact: true })).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
});

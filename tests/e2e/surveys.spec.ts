import { expect, test, type Page } from '@playwright/test';

import type { MockDatabase } from '../../src/services/mock/database';
import { demoMaterials, demoSurveys, demoUsers } from '../../src/services/mock/seed';

async function login(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email address', { exact: true }).fill('responden@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/home$/);
}
async function seedSession(page: Page, completed = false): Promise<void> {
  const db: MockDatabase = {
    version: 1,
    users: demoUsers,
    credentials: [],
    materials: demoMaterials,
    surveys: demoSurveys,
    progress: [],
    submissions: completed
      ? [
          {
            id: 'pre-done',
            userId: 'respondent-1',
            surveyId: 'pretest',
            answers: Object.fromEntries(
              demoSurveys[0]!.questions.map((question) => [
                question.id,
                question.options.find((option) => option.score === 1)!.id,
              ]),
            ),
            score: 100,
            submittedAt: '2026-12-05T00:00:00Z',
          },
        ]
      : [],
  };
  await page.addInitScript((value) => {
    if (!localStorage.getItem('sehat-bersama:mock-db'))
      localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(value));
    sessionStorage.setItem('sehat-bersama:session', JSON.stringify({ userId: 'respondent-1' }));
  }, db);
}
async function answerSurvey(page: Page): Promise<void> {
  const choices = ['Salah', 'Benar', 'Benar', 'Salah', 'Benar'];
  for (const [index, choice] of choices.entries()) {
    await expect(page.getByText(`${index + 1} dari 5`, { exact: true })).toBeVisible();
    await page.getByRole('radio', { name: choice, exact: true }).check();
    await expect(page.getByRole('status')).toHaveText('Draft tersimpan');
    if (index < choices.length - 1) await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
  }
}
async function confirmSubmit(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Kirim', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Terima kasih!', exact: true })).toBeVisible();
}

test('completes pre-test, materials, post-test, then verifies admin results and CSV', async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await login(page);
  await page.getByRole('tab', { name: 'Kuesioner', exact: true }).click();
  await expect(page.locator('.survey-card')).toHaveCount(2);
  await expect(page.locator('.survey-card').filter({ hasText: 'Post-test' })).toBeDisabled();
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page).toHaveURL(/\/survey\/pretest$/);
  await expect(page.getByText('1 dari 5', { exact: true })).toBeVisible();
  await expect(page.locator('ion-tab-bar:visible')).toHaveCount(0);
  await expect(page.locator('ion-menu:visible')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Pilih satu jawaban');
  await expect(page.getByText('1 dari 5', { exact: true })).toBeVisible();
  await answerSurvey(page);
  await page.getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Periksa lagi', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
  // Two immediate confirmation clicks must still create one submission.
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Kirim', exact: true })
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(page).toHaveURL(/\/survey\/pretest\/done$/);
  await expect(page.getByRole('heading', { name: 'Terima kasih!', exact: true })).toBeVisible();
  await expect(page.getByText('Skor Anda')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('sehat-bersama:draft:respondent-1:pretest'))).toBeNull();
  await page.reload();
  await expect(page.getByText('Pre-test selesai', { exact: true })).toBeVisible();
  await page.goto('/survey/pretest');
  await expect(page).toHaveURL(/\/survey\/pretest\/done$/);
  await page.getByRole('button', { name: 'Ke Beranda', exact: true }).click();
  await expect(page.getByRole('heading', { name: demoMaterials[0]!.title, exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Kuesioner', exact: true }).click();
  await expect(page.locator('.survey-card').filter({ hasText: 'Pre-test' })).toBeDisabled();
  await expect(page.locator('.survey-card').filter({ hasText: 'Post-test' })).toBeDisabled();
  await page.getByRole('tab', { name: 'Materi', exact: true }).click();
  for (const material of demoMaterials) {
    await page.locator('.material-card:visible').filter({ hasText: material.title }).click();
    await page.getByRole('button', { name: 'Tandai selesai', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Materi selesai', exact: true })).toBeDisabled();
    await page.getByRole('link', { name: 'Kembali ke daftar materi', exact: true }).click();
  }
  await page.getByRole('tab', { name: 'Kuesioner', exact: true }).click();
  await expect(page.locator('.survey-card').filter({ hasText: 'Post-test' })).toBeEnabled();
  await page.locator('.survey-card').filter({ hasText: 'Post-test' }).click();
  await answerSurvey(page);
  await confirmSubmit(page);
  await expect(page).toHaveURL(/\/survey\/posttest\/done$/);
  await page.getByRole('button', { name: 'Ke Beranda', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/home$/);
  await expect(page.getByRole('heading', { name: 'Semua tahap selesai', exact: true })).toBeVisible();
  const submissions = await page.evaluate(
    () => (JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase).submissions,
  );
  expect(submissions.map(({ surveyId, score }) => ({ surveyId, score }))).toEqual([
    { surveyId: 'pretest', score: 100 },
    { surveyId: 'posttest', score: 100 },
  ]);
  await page.getByRole('tab', { name: 'Profil', exact: true }).click();
  await page.getByRole('button', { name: 'Keluar', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel('Email address', { exact: true }).fill('admin@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/overview$/);
  await expect(page.locator('.stat-card').filter({ hasText: 'Selesai post-test' }).locator('strong')).toHaveText('1');
  await page.getByRole('tab', { name: 'Hasil', exact: true }).click();
  const results = page.locator('.admin-page:visible');
  await expect(
    results.locator('.admin-record-cards article').filter({ hasText: 'responden@demo.test' }).locator('dd'),
  ).toHaveText(['100', '100', '0']);
  await results.getByLabel('Cari responden', { exact: true }).fill('responden@demo.test');
  const downloadPromise = page.waitForEvent('download');
  await results.getByRole('button', { name: 'Ekspor CSV', exact: true }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  expect(Buffer.concat(chunks).toString('utf8')).toContain(
    'Responden Contoh 1,responden@demo.test,Selesai post-test,100,100,0',
  );
  expect(errors).toEqual([]);
});

test('restores answers and position after close and refresh, and deletes drafts on logout', async ({ page }) => {
  await login(page);
  await page.getByRole('tab', { name: 'Kuesioner', exact: true }).click();
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await page.getByRole('radio', { name: 'Salah', exact: true }).check();
  await expect(page.getByRole('status')).toHaveText('Draft tersimpan');
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
  await page.getByRole('radio', { name: 'Benar', exact: true }).check();
  await expect(page.getByRole('status')).toHaveText('Draft tersimpan');
  await page.getByRole('button', { name: 'Sebelumnya', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Salah', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
  await expect(page.getByText('2 dari 5', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await expect(page.locator('.survey-card').filter({ hasText: 'Pre-test' })).toContainText('Draft');
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page.getByText('2 dari 5', { exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeChecked();
  await page.reload();
  await expect(page.getByText('2 dari 5', { exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await page.getByRole('tab', { name: 'Profil', exact: true }).click();
  await page.getByRole('button', { name: 'Keluar', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => localStorage.getItem('sehat-bersama:draft:respondent-1:pretest'))).toBeNull();
});

test('enforces direct-route locks, role access, and does not show unsubmitted success', async ({ page }) => {
  await page.goto('/survey/pretest');
  await expect(page).toHaveURL(/\/login$/);
  await login(page);
  await page.goto('/survey/posttest');
  await expect(page.getByRole('alert')).toContainText('Selesaikan pre-test dan semua materi');
  await expect(page.getByRole('radio')).toHaveCount(0);
  await page.goto('/survey/pretest/done');
  await expect(page.getByText('Kuesioner ini belum dikirim.', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Terima kasih!', exact: true })).toHaveCount(0);
  await page.goto('/survey/missing');
  await expect(page.getByRole('alert')).toContainText('Kuesioner tidak ditemukan.');
  await page.getByRole('button', { name: 'Coba lagi', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Kuesioner tidak ditemukan.');
  await page.goto('/app/profile');
  await page.getByRole('button', { name: 'Keluar', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar', exact: true }).click();
  await page.getByLabel('Email address', { exact: true }).fill('admin@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/overview$/);
  await page.goto('/survey/pretest');
  await expect(page).toHaveURL(/\/admin\/overview$/);
  await page.goto('/survey/pretest/done');
  await expect(page).toHaveURL(/\/admin\/overview$/);
});

test('reports draft write failures, supports retry, and confirms leaving unsaved changes', async ({ page }) => {
  await seedSession(page);
  await page.goto('/survey/pretest');
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeVisible();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let failures = 2;
    Storage.prototype.setItem = function (key: string, value: string): void {
      if (key.startsWith('sehat-bersama:draft:') && failures-- > 0) throw new Error('Storage full');
      original.call(this, key, value);
    };
  });
  await page.getByRole('radio', { name: 'Benar', exact: true }).check();
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await expect(page.getByRole('status')).toHaveText('Draft belum tersimpan');
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap di sini', exact: true }).click();
  await expect(page).toHaveURL(/\/survey\/pretest$/);
  await page.getByRole('button', { name: 'Coba simpan lagi', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await page.getByRole('button', { name: 'Coba simpan lagi', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Draft tersimpan');
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/surveys$/);
  await expect(page.locator('.survey-card').filter({ hasText: 'Pre-test' })).toContainText('Draft');
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeChecked();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string): void {
      if (key.startsWith('sehat-bersama:draft:')) throw new Error('Storage full');
      original.call(this, key, value);
    };
  });
  await page.getByRole('radio', { name: 'Salah', exact: true }).check();
  await expect(page.getByRole('status')).toHaveText('Draft belum tersimpan');
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/surveys$/);
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeChecked();
});

test('preserves the draft when submission fails and permits one successful retry', async ({ page }) => {
  await seedSession(page);
  await page.goto('/survey/pretest');
  await answerSurvey(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let fail = true;
    Storage.prototype.setItem = function (key: string, value: string): void {
      if (key === 'sehat-bersama:mock-db' && fail) {
        fail = false;
        throw new Error('Storage full');
      }
      original.call(this, key, value);
    };
  });
  await page.getByRole('button', { name: 'Kirim jawaban', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Kirim', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  expect(
    await page.evaluate(() => (JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase).submissions),
  ).toHaveLength(0);
  expect(await page.evaluate(() => localStorage.getItem('sehat-bersama:draft:respondent-1:pretest'))).not.toBeNull();
  await confirmSubmit(page);
  expect(
    await page.evaluate(() => (JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase).submissions),
  ).toHaveLength(1);
});

test('shows scores only when configured and keeps focus pages responsive without navigation', async ({ page }) => {
  await seedSession(page, true);
  await page.route('**/src/config/app.ts', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body).toContain('showScoreToRespondent: false');
    await route.fulfill({
      response,
      body: body.replace('showScoreToRespondent: false', 'showScoreToRespondent: true'),
    });
  });
  await page.goto('/survey/pretest/done');
  await expect(page.getByText('Skor Anda')).toBeVisible();
  await expect(page.getByText('100 / 100', { exact: true })).toBeVisible();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('ion-tab-bar:visible')).toHaveCount(0);
    await expect(page.locator('ion-menu:visible')).toHaveCount(0);
  }
});

test('saves before closing or browser back and restores the current question', async ({ page }) => {
  await login(page);
  await page.getByRole('tab', { name: 'Kuesioner', exact: true }).click();
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await page.getByRole('radio', { name: 'Benar', exact: true }).check();
  // Close immediately, without waiting for the asynchronous save status.
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await expect(page.locator('.survey-card').filter({ hasText: 'Pre-test' })).toContainText('Draft');
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page.getByRole('radio', { name: 'Benar', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: 'Salah', exact: true }).check();
  await page.goBack();
  await expect(page).toHaveURL(/\/app\/surveys$/);
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page.getByRole('radio', { name: 'Salah', exact: true })).toBeChecked();
});

test('handles empty lists and corrupt drafts without discarding stored answers', async ({ page }) => {
  await seedSession(page);
  await page.goto('/app/surveys');
  await expect(page.locator('.survey-card')).toHaveCount(2);
  await page.evaluate(() =>
    localStorage.setItem(
      'sehat-bersama:draft:respondent-1:pretest',
      JSON.stringify({ answers: { 'pretest-q1': 'unknown' }, questionIndex: 99 }),
    ),
  );
  await page.locator('.survey-card').filter({ hasText: 'Pre-test' }).click();
  await expect(page.getByRole('alert')).toContainText('Draft tidak valid.');
  expect(await page.evaluate(() => localStorage.getItem('sehat-bersama:draft:respondent-1:pretest'))).not.toBeNull();
  await page.evaluate(() =>
    localStorage.setItem(
      'sehat-bersama:draft:respondent-1:pretest',
      JSON.stringify({ answers: { 'pretest-q1': 'false' }, questionIndex: 0 }),
    ),
  );
  await page.getByRole('button', { name: 'Coba lagi', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Salah', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Tutup kuesioner', exact: true }).click();
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase;
    data.surveys = [];
    localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByText('Belum ada kuesioner yang tersedia.', { exact: true })).toBeVisible();
});

test('supports keyboard answers, focuses each new question, and fits short mobile screens', async ({ page }) => {
  await seedSession(page);
  await page.goto('/survey/pretest');
  const choice = page.getByRole('radio', { name: 'Salah', exact: true });
  await choice.focus();
  await choice.press('Space');
  await expect(choice).toBeChecked();
  await expect(page.getByRole('status')).toHaveText('Draft tersimpan');
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
  await expect(page.getByRole('heading', { name: demoSurveys[0]!.questions[1]!.text, exact: true })).toBeFocused();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 640 });
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Tutup kuesioner', exact: true })).toBeInViewport();
    expect(
      await page
        .locator('.survey-question-page:visible')
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('ion-tab-bar:visible')).toHaveCount(0);
    await expect(page.locator('ion-menu:visible')).toHaveCount(0);
  }
});

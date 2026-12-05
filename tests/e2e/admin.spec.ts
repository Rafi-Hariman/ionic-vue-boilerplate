import { expect, test, type Page } from '@playwright/test';

import type { MockDatabase } from '../../src/services/mock/database';
import { demoMaterials, demoSurveys, demoUsers } from '../../src/services/mock/seed';

async function seedAdmin(page: Page, withResults = false): Promise<void> {
  const db: MockDatabase = {
    version: 1,
    users: structuredClone(demoUsers),
    credentials: [],
    materials: demoMaterials,
    surveys: demoSurveys,
    progress: [],
    submissions: [],
  };
  if (withResults) {
    db.users[0]!.name = '=SUM(1,2)';
    for (const [userIndex, scores] of [
      [0, [0, 100]],
      [1, [100, 0]],
    ] as const) {
      for (const [index, value] of scores.entries())
        db.submissions.push({
          id: `submission-${userIndex}-${index}`,
          userId: db.users[userIndex]!.id,
          surveyId: demoSurveys[index]!.id,
          answers: {},
          score: value,
          submittedAt: '2026-12-05T00:00:00Z',
        });
    }
    db.submissions.push({
      id: 'pre-only',
      userId: 'respondent-3',
      surveyId: 'pretest',
      answers: {},
      score: 40,
      submittedAt: '2026-12-05T00:00:00Z',
    });
  }
  await page.addInitScript((value) => {
    if (!localStorage.getItem('sehat-bersama:mock-db'))
      localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(value));
    sessionStorage.setItem('sehat-bersama:session', JSON.stringify({ userId: 'admin-1' }));
  }, db);
}
function visiblePage(page: Page, title: string) {
  return page
    .locator('main.admin-page:visible')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });
}
async function openTab(page: Page, name: string): Promise<void> {
  await page.getByRole('tab', { name, exact: true }).click();
  await expect(visiblePage(page, name)).toBeVisible();
}
async function failWrites(page: Page): Promise<void> {
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let failures = 1;
    Storage.prototype.setItem = function (key: string, value: string): void {
      if (key === 'sehat-bersama:mock-db' && failures-- > 0) throw new Error('Storage full');
      original.call(this, key, value);
    };
  });
}
async function fillMaterial(page: Page, title: string): Promise<void> {
  await page.getByLabel('Judul materi', { exact: true }).fill(title);
  await page.getByLabel('Kategori', { exact: true }).fill('Contoh penelitian');
  await page.getByLabel('Durasi (menit)', { exact: true }).fill('7');
  await page.getByLabel('Isi materi', { exact: true }).fill('Isi contoh untuk pengujian, bukan saran medis.');
}
async function confirmDelete(page: Page): Promise<void> {
  await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus', exact: true }).click();
}

test('loads overview, searches and filters respondent stages, and switches between cards and tables', async ({
  page,
}) => {
  await seedAdmin(page, true);
  await page.goto('/admin/overview');
  const overview = visiblePage(page, 'Ringkasan');
  await expect(overview.locator('.stat-card').filter({ hasText: 'Jumlah responden' }).locator('strong')).toHaveText(
    '8',
  );
  await expect(overview.locator('.stat-card').filter({ hasText: 'Selesai pre-test' }).locator('strong')).toHaveText(
    '3',
  );
  await expect(overview.locator('.stat-card').filter({ hasText: 'Selesai post-test' }).locator('strong')).toHaveText(
    '2',
  );
  await openTab(page, 'Responden');
  const respondents = visiblePage(page, 'Responden');
  await expect(respondents.locator('.admin-record-cards article')).toHaveCount(8);
  await respondents.getByLabel('Cari responden', { exact: true }).fill('RESPONDEN2@DEMO.TEST');
  await expect(respondents.getByRole('status')).toHaveText('1 dari 8 responden');
  await expect(respondents.locator('.admin-record-cards')).toContainText('Responden Contoh 2');
  await respondents.getByLabel('Cari responden', { exact: true }).fill('');
  await respondents.getByLabel('Status responden', { exact: true }).selectOption('pre');
  await expect(respondents.getByRole('status')).toHaveText('1 dari 8 responden');
  await expect(respondents.locator('.admin-record-cards')).toContainText('Responden Contoh 3');
  await respondents.getByLabel('Status responden', { exact: true }).selectOption('post');
  await expect(respondents.getByRole('status')).toHaveText('2 dari 8 responden');
  await respondents.getByLabel('Status responden', { exact: true }).selectOption('new');
  await expect(respondents.getByRole('status')).toHaveText('5 dari 8 responden');
  await respondents.getByLabel('Cari responden', { exact: true }).fill('tidak ditemukan');
  await expect(respondents.getByText('Tidak ada responden yang cocok.', { exact: true })).toBeVisible();
  await respondents.getByRole('button', { name: 'Hapus filter', exact: true }).click();
  for (const width of [360, 390, 768, 991, 992, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    if (width < 768) {
      await expect(respondents.getByRole('table')).toHaveCount(0);
      await expect(respondents.locator('.admin-record-cards')).toBeVisible();
    } else {
      await expect(respondents.getByRole('table')).toBeVisible();
      await expect(respondents.locator('.admin-record-cards')).toBeHidden();
    }
    expect(await respondents.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('exports filtered results with BOM, safe text, zero scores, signed differences and empty missing scores', async ({
  page,
}) => {
  await seedAdmin(page, true);
  await page.goto('/admin/results');
  const results = visiblePage(page, 'Hasil');
  await expect(results.locator('.admin-record-cards article')).toHaveCount(8);
  const first = results.locator('.admin-record-cards article').filter({ hasText: '=SUM(1,2)' });
  await expect(first.locator('dd')).toHaveText(['0', '100', '+100']);
  await expect(
    results.locator('.admin-record-cards article').filter({ hasText: 'Responden Contoh 2' }).locator('dd'),
  ).toHaveText(['100', '0', '-100']);
  await expect(
    results.locator('.admin-record-cards article').filter({ hasText: 'Responden Contoh 3' }).locator('dd'),
  ).toHaveText(['40', '—', '—']);
  await results.getByLabel('Status responden', { exact: true }).selectOption('post');
  const downloadPromise = page.waitForEvent('download');
  await results.getByRole('button', { name: 'Ekspor CSV', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('hasil-penelitian.csv');
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const csv = Buffer.concat(chunks);
  expect([...csv.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  const text = csv.toString('utf8');
  expect(text).toContain('"\'=SUM(1,2)",responden@demo.test,Selesai post-test,0,100,100');
  expect(text).toContain('Responden Contoh 2,responden2@demo.test,Selesai post-test,100,0,-100');
  expect(text.trim().split('\r\n')).toHaveLength(3);
  await results.getByLabel('Status responden', { exact: true }).selectOption('pre');
  const preDownloadPromise = page.waitForEvent('download');
  await results.getByRole('button', { name: 'Ekspor CSV', exact: true }).click();
  const preStream = await (await preDownloadPromise).createReadStream();
  const preChunks: Buffer[] = [];
  for await (const chunk of preStream) preChunks.push(Buffer.from(chunk));
  expect(Buffer.concat(preChunks).toString('utf8')).toContain(
    'Responden Contoh 3,responden3@demo.test,Selesai pre-test,40,,',
  );
  await results.getByLabel('Cari responden', { exact: true }).fill('missing');
  await expect(results.getByRole('button', { name: 'Ekspor CSV', exact: true })).toBeDisabled();
});

test('creates, edits, persists and deletes material with retry and delete confirmation', async ({ page }) => {
  await seedAdmin(page);
  await page.goto('/admin/content');
  const content = visiblePage(page, 'Konten');
  await content.getByRole('button', { name: 'Tambah materi', exact: true }).click();
  await fillMaterial(page, 'Contoh materi baru');
  await page.getByLabel('URL video embed (opsional)', { exact: true }).fill('https://example.com/video');
  await page.getByRole('button', { name: 'Simpan materi', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Gunakan URL embed HTTPS');
  await page.getByLabel('URL video embed (opsional)', { exact: true }).fill('https://www.youtube.com/embed/example');
  await failWrites(page);
  await page.getByRole('button', { name: 'Simpan materi', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await expect(page.getByLabel('Judul materi', { exact: true })).toHaveValue('Contoh materi baru');
  await page.getByRole('button', { name: 'Simpan materi', exact: true }).click();
  await expect(content.getByRole('status')).toHaveText('Konten berhasil disimpan.');
  await expect(content.getByRole('heading', { name: 'Contoh materi baru', exact: true })).toBeVisible();
  await content.getByRole('button', { name: 'Ubah materi Contoh materi baru', exact: true }).click();
  await page.getByLabel('Judul materi', { exact: true }).fill('Contoh materi diubah');
  await page.getByRole('button', { name: 'Simpan materi', exact: true }).click();
  await expect(content.getByRole('heading', { name: 'Contoh materi diubah', exact: true })).toBeVisible();
  await page.reload();
  await expect(content.getByRole('heading', { name: 'Contoh materi diubah', exact: true })).toBeVisible();
  await content.getByRole('button', { name: 'Hapus materi Contoh materi diubah', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Batal', exact: true }).click();
  await expect(content.getByRole('heading', { name: 'Contoh materi diubah', exact: true })).toBeVisible();
  await failWrites(page);
  await content.getByRole('button', { name: 'Hapus materi Contoh materi diubah', exact: true }).click();
  await confirmDelete(page);
  await expect(content.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await expect(content.getByRole('heading', { name: 'Contoh materi diubah', exact: true })).toBeVisible();
  await content.getByRole('button', { name: 'Hapus materi Contoh materi diubah', exact: true }).click();
  await confirmDelete(page);
  await expect(content.getByRole('heading', { name: 'Contoh materi diubah', exact: true })).toHaveCount(0);
  const materials = await page.evaluate(
    () => (JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase).materials,
  );
  expect(materials).toHaveLength(4);
});

test('edits survey questions and options, retries failures, then recreates a deleted stage', async ({ page }) => {
  await seedAdmin(page);
  await page.goto('/admin/content');
  const content = visiblePage(page, 'Konten');
  await expect(content.getByRole('button', { name: 'Tambah kuesioner', exact: true })).toBeDisabled();
  await content.getByRole('button', { name: `Ubah kuesioner ${demoSurveys[0]!.title}`, exact: true }).click();
  await expect(page.getByLabel('Tahap', { exact: true })).toBeDisabled();
  await page.getByLabel('Pertanyaan 1', { exact: true }).fill('Contoh soal diperbarui?');
  await page.getByRole('button', { name: 'Tambah opsi soal 1', exact: true }).click();
  await page.getByLabel('Opsi 1.3', { exact: true }).fill('Pilihan tambahan');
  await page.getByLabel('Skor 1.3', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Tambah soal', exact: true }).click();
  await page.getByLabel('Pertanyaan 6', { exact: true }).fill('Contoh soal keenam?');
  await page.getByLabel('Opsi 6.1', { exact: true }).fill('Ya');
  await page.getByLabel('Opsi 6.2', { exact: true }).fill('Tidak');
  await page.getByRole('button', { name: 'Tambah soal', exact: true }).click();
  await page.getByRole('button', { name: 'Hapus soal 7', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Batal', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByLabel('Pertanyaan 7', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hapus soal 7', exact: true }).click();
  await confirmDelete(page);
  await expect(page.getByLabel('Pertanyaan 7', { exact: true })).toHaveCount(0);
  await failWrites(page);
  await page.getByRole('button', { name: 'Simpan kuesioner', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await expect(page.getByLabel('Pertanyaan 6', { exact: true })).toHaveValue('Contoh soal keenam?');
  await page.getByRole('button', { name: 'Simpan kuesioner', exact: true }).click();
  await expect(content.getByRole('status')).toHaveText('Konten berhasil disimpan.');
  await page.reload();
  const pre = content
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: demoSurveys[0]!.title, exact: true }) });
  await pre.getByText('Lihat soal dan opsi', { exact: true }).click();
  await expect(pre.getByText('Contoh soal diperbarui?', { exact: true })).toBeVisible();
  await expect(pre.getByText('Pilihan tambahan · skor 2', { exact: true })).toBeVisible();
  await expect(pre.getByText('Contoh soal keenam?', { exact: true })).toBeVisible();
  await content.getByRole('button', { name: `Hapus kuesioner ${demoSurveys[1]!.title}`, exact: true }).click();
  await confirmDelete(page);
  await expect(content.getByRole('button', { name: 'Tambah kuesioner', exact: true })).toBeEnabled();
  await content.getByRole('button', { name: 'Tambah kuesioner', exact: true }).click();
  await expect(page.getByLabel('Tahap', { exact: true })).toHaveValue('posttest');
  await page.getByLabel('Judul kuesioner', { exact: true }).fill('Contoh post-test baru');
  await page.getByLabel('Pertanyaan 1', { exact: true }).fill('Contoh pertanyaan baru?');
  await page.getByLabel('Opsi 1.1', { exact: true }).fill('Ya');
  await page.getByLabel('Opsi 1.2', { exact: true }).fill('Tidak');
  await page.getByLabel('Skor 1.1', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Simpan kuesioner', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('setidaknya satu skor positif');
  await page.getByLabel('Skor 1.1', { exact: true }).fill('1');
  await page.getByRole('button', { name: 'Simpan kuesioner', exact: true }).evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  await expect(content.getByRole('heading', { name: 'Contoh post-test baru', exact: true })).toBeVisible();
  const surveys = await page.evaluate(
    () => (JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase).surveys,
  );
  expect(surveys.filter((item) => item.type === 'posttest')).toHaveLength(1);
  expect(surveys.find((item) => item.type === 'pretest')!.questions).toHaveLength(6);
});

test('locks submitted surveys in the UI and rejects a save when a submission arrives after editing starts', async ({
  page,
}) => {
  await seedAdmin(page, true);
  await page.goto('/admin/content');
  const content = visiblePage(page, 'Konten');
  await expect(
    content.getByRole('button', { name: `Ubah kuesioner ${demoSurveys[0]!.title}`, exact: true }),
  ).toBeDisabled();
  await expect(
    content.getByRole('button', { name: `Hapus kuesioner ${demoSurveys[1]!.title}`, exact: true }),
  ).toBeDisabled();
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase;
    data.submissions = [];
    localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
  });
  await page.reload();
  await content.getByRole('button', { name: `Ubah kuesioner ${demoSurveys[0]!.title}`, exact: true }).click();
  await page.getByLabel('Judul kuesioner', { exact: true }).fill('Perubahan harus ditolak');
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase;
    data.submissions.push({
      id: 'incoming',
      userId: 'respondent-1',
      surveyId: 'pretest',
      answers: {},
      score: 0,
      submittedAt: '2026-12-05T00:00:00Z',
    });
    localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
  });
  await page.getByRole('button', { name: 'Simpan kuesioner', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('sudah memiliki jawaban');
  expect(
    await page.evaluate(
      () => (JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase).surveys[0]!.title,
    ),
  ).toBe(demoSurveys[0]!.title);
});

test('confirms discarding form changes on cancel and tab navigation, and fits editor layouts', async ({ page }) => {
  await seedAdmin(page);
  await page.goto('/admin/content');
  const content = visiblePage(page, 'Konten');
  await content.getByRole('button', { name: 'Tambah materi', exact: true }).click();
  await fillMaterial(page, 'Belum tersimpan');
  await page.getByRole('button', { name: 'Batal', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap di sini', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByLabel('Judul materi', { exact: true })).toHaveValue('Belum tersimpan');
  await page.getByRole('tab', { name: 'Hasil', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap di sini', exact: true }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page).toHaveURL(/\/admin\/content$/);
  await page.getByRole('button', { name: 'Batal', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Buang perubahan', exact: true }).click();
  await content.getByRole('button', { name: `Ubah kuesioner ${demoSurveys[0]!.title}`, exact: true }).click();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    expect(await content.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('tab', { name: 'Hasil', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Buang perubahan', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/results$/);
  await openTab(page, 'Konten');
  await expect(content.getByRole('form')).toHaveCount(0);
});

test('shows recoverable load errors and empty respondent/content states', async ({ page }) => {
  await seedAdmin(page);
  await page.goto('/admin/results');
  await expect(visiblePage(page, 'Hasil').getByRole('status')).toHaveText('8 dari 8 responden');
  await page.evaluate(() => {
    const original = Storage.prototype.getItem;
    let failures = 1;
    Storage.prototype.getItem = function (key: string): string | null {
      if (key === 'sehat-bersama:mock-db' && failures-- > 0) throw new Error('Storage unavailable');
      return original.call(this, key);
    };
  });
  await openTab(page, 'Responden');
  const respondents = visiblePage(page, 'Responden');
  await expect(respondents.getByRole('alert')).toContainText('Penyimpanan browser tidak tersedia');
  await respondents.getByRole('button', { name: 'Coba lagi', exact: true }).click();
  await expect(respondents.getByRole('status')).toHaveText('8 dari 8 responden');
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('sehat-bersama:mock-db')!) as MockDatabase;
    data.users = data.users.filter((user) => user.role === 'admin');
    data.materials = [];
    data.surveys = [];
    localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(data));
  });
  await openTab(page, 'Hasil');
  await expect(visiblePage(page, 'Hasil').getByText('Belum ada responden terdaftar.', { exact: true })).toBeVisible();
  await expect(visiblePage(page, 'Hasil').getByRole('button', { name: 'Ekspor CSV', exact: true })).toBeDisabled();
  await openTab(page, 'Konten');
  await expect(visiblePage(page, 'Konten').getByText('Belum ada materi.', { exact: true })).toBeVisible();
  await expect(visiblePage(page, 'Konten').getByText('Belum ada kuesioner.', { exact: true })).toBeVisible();
});

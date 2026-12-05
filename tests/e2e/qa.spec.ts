import { expect, test, type Page } from '@playwright/test';

import type { MockDatabase } from '../../src/services/mock/database';
import { demoMaterials, demoSurveys, demoUsers } from '../../src/services/mock/seed';

async function expectNoOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(async () => {
    const contents = await Promise.all(
      Array.from(
        document.querySelectorAll(
          'ion-page:not(.ion-page-hidden) ion-content, .ion-page:not(.ion-page-hidden) ion-content',
        ),
      ).map((content) => (content as HTMLElement & { getScrollElement(): Promise<HTMLElement> }).getScrollElement()),
    );
    return [document.documentElement, ...contents].map((element) => ({
      scroll: element.scrollWidth,
      width: element.clientWidth,
    }));
  });
  for (const size of overflow) expect(size.scroll).toBeLessThanOrEqual(size.width + 1);
}

for (const role of ['respondent', 'admin'] as const) {
  test(`${role} deep routes refresh and fit every target width including Ionic scroll containers`, async ({ page }) => {
    test.setTimeout(60000);
    const db: MockDatabase = {
      version: 1,
      users: demoUsers,
      credentials: [],
      materials: demoMaterials,
      surveys: demoSurveys,
      progress: [],
      submissions: [
        {
          id: 'qa-pre',
          userId: 'respondent-1',
          surveyId: 'pretest',
          score: 100,
          answers: Object.fromEntries(
            demoSurveys[0]!.questions.map((question) => [question.id, question.options[0]!.id]),
          ),
          submittedAt: '2026-12-05T00:00:00Z',
        },
      ],
    };
    await page.addInitScript(
      ({ database, userId }) => {
        if (!localStorage.getItem('sehat-bersama:mock-db'))
          localStorage.setItem('sehat-bersama:mock-db', JSON.stringify(database));
        sessionStorage.setItem('sehat-bersama:session', JSON.stringify({ userId }));
      },
      { database: db, userId: role === 'admin' ? 'admin-1' : 'respondent-1' },
    );
    const routes =
      role === 'admin'
        ? ['/admin/overview', '/admin/respondents', '/admin/results', '/admin/content']
        : [
            '/app/home',
            '/app/materials',
            '/app/materials/material-1',
            '/app/surveys',
            '/app/profile',
            '/survey/pretest/done',
          ];
    for (const width of [360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator('h1:visible')).toHaveCount(1);
        await expect(page.locator('ion-skeleton-text:visible')).toHaveCount(0);
        await page.reload();
        await expect(page).toHaveURL(new RegExp(`${route}$`));
        await expect(page.locator('h1:visible')).toHaveCount(1);
        await expect(page.locator('ion-skeleton-text:visible')).toHaveCount(0);
        await expectNoOverflow(page);
      }
    }
  });
}

test('keyboard can log in with a visible focus indicator and navigate to materials', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByLabel('Email address', { exact: true })).toBeVisible();
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press('Tab');
    if (
      await page.getByLabel('Email address', { exact: true }).evaluate((element) => element === document.activeElement)
    )
      break;
  }
  const email = page.getByLabel('Email address', { exact: true });
  await expect(email).toBeFocused();
  await expect(page.locator('.input-shell').first()).not.toHaveCSS('box-shadow', 'none');
  await page.keyboard.type('responden@demo.test');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password', { exact: true })).toBeFocused();
  await page.keyboard.type('demo12345');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/app\/home$/);
  const materials = page.getByRole('tab', { name: 'Materi', exact: true });
  await materials.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/app\/materials$/);
  await expect(page.getByRole('heading', { name: 'Materi', exact: true })).toBeVisible();
});

test('survey radio keyboard selection saves, moves focus, and restores after refresh at reduced height', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 420 });
  await page.goto('/login');
  await page.getByLabel('Email address', { exact: true }).fill('responden@demo.test');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/home$/);
  await page.goto('/survey/pretest');
  const question = page.locator('.survey-question-page h2');
  await expect(question).toBeVisible();
  const first = page.getByRole('radio').first();
  for (let index = 0; index < 8; index++) {
    await page.keyboard.press('Tab');
    if (await first.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(first).toBeFocused();
  await expect(page.locator('.option-card').first()).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(first).toBeChecked();
  await expect(page.getByRole('status')).toHaveText('Draft tersimpan');
  const next = page.getByRole('button', { name: 'Lanjut', exact: true });
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('2 dari 5', { exact: true })).toBeVisible();
  await expect(question).toBeFocused();
  await page.reload();
  await expect(page.getByText('2 dari 5', { exact: true })).toBeVisible();
  await expectNoOverflow(page);
  await next.scrollIntoViewIfNeeded();
  const box = await next.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThanOrEqual(420);
});

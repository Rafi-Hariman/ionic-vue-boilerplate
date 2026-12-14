import { expect, test } from '@playwright/test';

for (const role of ['respondent', 'admin'] as const) {
  test(`${role} navigation switches between tabs and sidebar across breakpoints`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/login');
    await page
      .getByLabel('Email address', { exact: true })
      .fill(role === 'admin' ? 'admin@demo.test' : 'responden@demo.test');
    await page.getByLabel('Password', { exact: true }).fill('demo12345');
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    const items =
      role === 'admin'
        ? [
            { label: 'Ringkasan', path: '/admin/overview' },
            { label: 'Responden', path: '/admin/respondents' },
            { label: 'Hasil', path: '/admin/results' },
            { label: 'Konten', path: '/admin/content' },
          ]
        : [
            { label: 'Beranda', path: '/app/home' },
            { label: 'Materi', path: '/app/materials' },
            { label: 'Kuesioner', path: '/app/surveys' },
            { label: 'Profil', path: '/app/profile' },
          ];
    const shell = page.locator(`.app-shell-${role}`);
    const tabs = shell.locator('ion-tab-bar');
    const menu = shell.locator('ion-menu');
    await expect(tabs).toBeVisible();
    await expect(menu).toBeHidden();
    for (const item of items) {
      const tab = tabs.locator('ion-tab-button').filter({ hasText: item.label });
      await tab.click();
      await expect(page).toHaveURL(new RegExp(`${item.path}$`));
      await expect(tab).toHaveAttribute('aria-current', 'page');
      await expect(page.getByRole('heading', { name: item.label, exact: true })).toBeVisible();
    }
    await page.reload();
    await expect(page.getByRole('heading', { name: items[3]!.label, exact: true })).toBeVisible();
    // Keep the same mounted shell while crossing the split-pane breakpoint.
    // Admin keeps the bottom bar until 1200px; respondent switches at 992px.
    const wideNav = role === 'admin' ? 1200 : 992;
    for (const width of [360, 768, 991, 992, 1280, 390]) {
      await page.setViewportSize({ width, height: 844 });
      if (width >= wideNav) {
        await expect(menu).toBeVisible();
        await expect(tabs).toBeHidden();
        await expect(menu).toHaveCSS('width', '264px');
        const target = items[1]!;
        await menu.getByRole('link', { name: target.label, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`${target.path}$`));
        await expect(menu.getByRole('link', { name: target.label, exact: true })).toHaveAttribute(
          'aria-current',
          'page',
        );
        const pane = shell.locator('ion-split-pane');
        const contentId = await pane.getAttribute('content-id');
        await expect(shell.locator(`#${contentId} > ion-tabs`)).toBeVisible();
      } else {
        await expect(tabs).toBeVisible();
        await expect(menu).toBeHidden();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await tabs.locator('ion-tab-button').filter({ hasText: items[2]!.label }).click();
    await expect(page).toHaveURL(new RegExp(`${items[2]!.path}$`));
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${items[1]!.path}$`));
    await expect(page.getByRole('heading', { name: items[1]!.label, exact: true })).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 844 });
    await menu.getByRole('button', { name: 'Keluar', exact: true }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Batal', exact: true }).click();
    await expect(menu).toBeVisible();
    await menu.getByRole('button', { name: 'Keluar', exact: true }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar', exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('ion-tab-bar:visible')).toHaveCount(0);
    await expect(page.locator('ion-menu:visible')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

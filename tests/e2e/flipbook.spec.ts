import { expect, test } from '@playwright/test';

test('book forwards boundary scroll and synchronizes progress with Vue', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/login');
  await page.getByRole('button', { name: 'Google', exact: true }).click();
  await page.getByLabel('Account email').fill('flipbook@example.test');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  const host = page.locator('.v3-flipbook');
  const contents = host.getByRole('button', { name: 'Daftar isi', exact: true });
  await expect(contents).toBeEnabled();
  const frame = page.frameLocator('.v3-flipbook-frame');
  await expect(host.getByRole('status')).toContainText('Halaman 1 dari 17');
  await contents.click();
  await expect(frame.locator('#pi')).toHaveText('2 / 17');
  await expect(host.getByRole('status')).toContainText('Halaman 2 dari 17');
  const content = page.locator('ion-content').last();
  await host.scrollIntoViewIfNeeded();
  const scrollTop = () =>
    content.evaluate(async (el) => {
      const contentElement = el as HTMLElement & { getScrollElement(): Promise<HTMLElement> };
      return (await contentElement.getScrollElement()).scrollTop;
    });
  await frame.locator('.pg.cur .pgi').evaluate((el) => {
    el.scrollTop = 0;
  });
  const beforeUp = await scrollTop();
  await frame.locator('.pg.cur .pgi').dispatchEvent('wheel', { deltaY: -150, deltaMode: 0 });
  await expect.poll(scrollTop).toBeLessThan(beforeUp);
  const beforeTouch = await scrollTop();
  await frame.locator('.pg.cur .pgi').evaluate((el) => {
    const touch = (y: number) => new Touch({ identifier: 1, target: el, clientX: 100, clientY: y });
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [touch(200)] }));
    el.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [touch(260)] }));
    el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [] }));
  });
  await expect.poll(scrollTop).toBeLessThan(beforeTouch);
  const beforeInner = await scrollTop();
  await frame.locator('.pg.cur .pgi').dispatchEvent('wheel', { deltaY: 80, deltaMode: 0 });
  await expect.poll(() => frame.locator('.pg.cur .pgi').evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  expect(await scrollTop()).toBe(beforeInner);
  await frame.locator('.pg.cur .pgi').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await frame.locator('.pg.cur .pgi').dispatchEvent('wheel', { deltaY: 150, deltaMode: 0 });
  await expect.poll(scrollTop).toBeGreaterThan(beforeInner);
  await contents.click();
  await frame.locator('#toc1').click();
  await expect(host.getByRole('status')).toContainText('Halaman 4 dari 17');
  // Complete the source book's nine cards through real DOM interaction.
  const cards = frame.locator('.pg.cur .fl');
  for (let index = 0; index < (await cards.count()); index++) await cards.nth(index).click();
  await expect(host.getByRole('status')).toContainText('1 dari 5 misi selesai');
  await page.locator('.v3-flipbook-frame').evaluate((el) => {
    const iframe = el as HTMLIFrameElement;
    iframe.setAttribute('src', iframe.src);
  });
  await expect(host.getByRole('status')).toContainText('Halaman 4 dari 17');
  await expect(frame.locator('#pi')).toHaveText('4 / 17');
  await expect(frame.locator('#toc1')).toHaveClass(/done/);
  // Messages from the global window cannot spoof a private MessagePort update.
  await page.evaluate(() => window.postMessage({ type: 'progress', progress: { page: 17 } }, '*'));
  await expect(host.getByRole('status')).toContainText('Halaman 4 dari 17');
  expect(errors).toEqual([]);
});

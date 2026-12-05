import { expect, test } from '@playwright/test';

test('visits the app root url', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();
});

test('navigates between the three auth screens and toggles password visibility', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Password', { exact: true }).fill('demo12345');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
  await page.getByRole('link', { name: 'Sign Up here' }).click();
  await expect(page.getByRole('heading', { name: 'Create Account' })).toBeVisible();
  await page.getByRole('link', { name: 'Sign In here' }).click();
  await page.getByRole('link', { name: 'Forgot Password' }).click();
  await expect(page.getByRole('heading', { name: 'Forgot Password' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Forgot Password' })).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();
});

test('auth pages fit phone, tablet and desktop widths', async ({ page }) => {
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/login', '/register', '/forgot-password']) {
      await page.goto(route);
      await expect(page.getByRole('heading')).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: window.innerWidth,
        scroll: document.documentElement.scrollWidth,
        panel: document.querySelector('.auth-panel')?.getBoundingClientRect().width,
      }));
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport);
      if (width >= 768) expect(dimensions.panel).toBeLessThanOrEqual(420);
      await expect(
        page.getByRole('button', {
          name: route === '/login' ? 'Login' : route === '/register' ? 'Create Account' : 'Continue',
          exact: true,
        }),
      ).toBeVisible();
    }
  }
});

test('matches the reference copy and social account options', async ({ page }) => {
  const screens = [
    {
      route: '/login',
      title: 'Log in',
      subtitle: 'Enter your email and password to securely access your account and manage your services.',
      footer: "Don't have an account?",
    },
    {
      route: '/register',
      title: 'Create Account',
      subtitle: 'Create a new account to get started and enjoy seamless access to our features.',
      footer: 'Already have an account?',
    },
    {
      route: '/forgot-password',
      title: 'Forgot Password',
      subtitle: 'Enter your email address to receive a reset link and regain access to your account.',
    },
  ];
  for (const screen of screens) {
    await page.goto(screen.route);
    await expect(page.getByRole('heading', { name: screen.title, exact: true })).toBeVisible();
    await expect(page.getByText(screen.subtitle, { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder('Email address', { exact: true })).toBeVisible();
    if (screen.footer) {
      await expect(page.getByText(screen.footer, { exact: true })).toBeVisible();
      await expect(page.getByText('Or Continue With Account', { exact: true })).toBeVisible();
      for (const provider of ['Facebook', 'Google', 'Apple']) {
        await expect(page.getByRole('button', { name: `Continue with ${provider}`, exact: true })).toBeVisible();
      }
    } else {
      await expect(page.getByText('Or Continue With Account')).toHaveCount(0);
    }
  }
  await page.goto('/register');
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByRole('status')).toHaveText('Google sign-in is currently unavailable.');
});

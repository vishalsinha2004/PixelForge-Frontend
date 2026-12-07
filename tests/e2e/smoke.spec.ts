import { expect, test } from '@playwright/test';

test('landing page loads and links to sign in and register', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', {
      name: /turn screenshots and prompts into real, editable websites/i,
    })
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /start building/i })).toBeVisible();
});

test('protected dashboard redirects unauthenticated users to login', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
});
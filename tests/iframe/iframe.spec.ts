import { test, expect } from '@playwright/test';

test.describe('AutomationExercise (iframe via proxy)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/__embed');

    const frame = page.frameLocator('#site');

    // wait for app to load inside iframe
    await expect(
      frame.getByRole('link', { name: /Signup \/ Login/i })
    ).toBeVisible({ timeout: 30000 });
  });

  test('home page navigation is visible', async ({ page }) => {
    const frame = page.frameLocator('#site');

    await expect(frame.getByRole('link', { name: /Home/i }).first()).toBeVisible();
    await expect(frame.getByRole('link', { name: /Products/i })).toBeVisible();
    await expect(frame.getByRole('link', { name: /Cart/i })).toBeVisible();
    await expect(frame.getByRole('link', { name: /Signup \/ Login/i })).toBeVisible();
  });

  test('user can navigate to products', async ({ page }) => {
    const frame = page.frameLocator('#site');

    await frame.getByRole('link', { name: /Products/i }).first().click();
    await expect(frame.getByRole('heading', { name: /All Products/i })).toBeVisible({ timeout: 20000 });
  });

  test('user can search products', async ({ page }) => {
    const frame = page.frameLocator('#site');

    await frame.getByRole('link', { name: /Products/i }).first().click();
    await frame.locator('#search_product').fill('dress');
    await frame.locator('#submit_search').click();

    await expect(frame.getByRole('heading', { name: /Searched Products/i })).toBeVisible({ timeout: 20000 });
    await expect(frame.locator('.features_items .product-image-wrapper').first()).toBeVisible();
  });

  test('signup and login page is visible', async ({ page }) => {
    const frame = page.frameLocator('#site');

    await frame.getByRole('link', { name: /Signup \/ Login/i }).click();

    await expect(frame.getByRole('heading', { name: /New User Signup!/i })).toBeVisible({ timeout: 20000 });
    await expect(frame.getByRole('heading', { name: /Login to your account/i })).toBeVisible();
  });
});
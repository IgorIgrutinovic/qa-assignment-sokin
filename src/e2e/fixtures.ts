import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { AuthPage } from '../pages/AuthPage.js';
import { ProductsPage } from '../pages/ProductsPage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';

/**
 * Ad / analytics / consent hosts. This site serves Google ads and a funding-
 * choices consent dialog that frequently inject interstitials and steal focus,
 * making flows flaky. Blocking them at the network layer is a deliberate
 * stability decision — we are testing the application, not its ad stack.
 */
const BLOCKED_HOSTS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'google-analytics.com',
  'googletagservices.com',
  'googletagmanager.com',
  'adservice.google',
  'fundingchoicesmessages.google.com',
  'pagead2',
];

type Pages = {
  home: HomePage;
  auth: AuthPage;
  products: ProductsPage;
  cart: CartPage;
  checkout: CheckoutPage;
};

export const test = base.extend<Pages>({
  page: async ({ page }, use) => {
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (BLOCKED_HOSTS.some((h) => url.includes(h))) return route.abort();
      return route.continue();
    });
    await use(page);
  },
  home: async ({ page }, use) => use(new HomePage(page)),
  auth: async ({ page }, use) => use(new AuthPage(page)),
  products: async ({ page }, use) => use(new ProductsPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect } from '@playwright/test';

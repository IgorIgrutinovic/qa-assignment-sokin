import { test, expect } from '../../src/e2e/fixtures.js';
import { ApiClient } from '../../src/api/apiClient.js';
import { makeUser, TestUser } from '../../src/data/user.js';

// End-to-end checkout flow (business-critical path)
test.describe('Checkout', () => {
  let user: TestUser;

  // Create test user via API for faster and stable setup
  test.beforeAll(async ({ playwright }) => {
    const ctx = await playwright.request.newContext({
      baseURL: 'https://automationexercise.com',
    });

    const api = new ApiClient(ctx);
    user = makeUser();

    const created = await api.createAccount(user);
    expect(created.responseCode, 'user should be created').toBe(201);

    await ctx.dispose();
  });

  // Cleanup test user via API
  test.afterAll(async ({ playwright }) => {
    const ctx = await playwright.request.newContext({
      baseURL: 'https://automationexercise.com',
    });

    const api = new ApiClient(ctx);

    await api.deleteAccount(user.email, user.password);
    await ctx.dispose();
  });

  test('user can complete checkout flow', async ({
    auth,
    home,
    products,
    cart,
    checkout,
  }) => {

    await test.step('login', async () => {
      await auth.goto();
      await auth.login(user.email, user.password);
      await home.assertLoggedInAs(user.name);
    });

    await test.step('add product to cart', async () => {
      await products.goto();
      await products.addNthProductToCart(0);
      await products.viewCart();

      expect(await cart.itemCount()).toBeGreaterThan(0);
    });

    await test.step('checkout details', async () => {
      await cart.checkout();
      await checkout.assertAddressShown(user);
      await checkout.addOrderComment(
        'Please deliver between 9am and 5pm.'
      );
    });

    await test.step('place order', async () => {
      await checkout.placeOrder();
      await checkout.pay(user.name);
      await checkout.assertOrderConfirmed();
    });
  });
});
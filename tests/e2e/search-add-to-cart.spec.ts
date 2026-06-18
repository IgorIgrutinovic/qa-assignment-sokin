import { test, expect } from '../../src/e2e/fixtures.js';

// Core shopping flow: search → add to cart → verify cart state
test.describe('Search and cart', () => {

  test('searched product can be added to cart', async ({
    products,
    cart,
  }) => {
    await products.goto();
    await products.search('dress');
    await expect(products.productCards.first()).toBeVisible();

    const productName = await products.addNthProductToCart(0);
    await products.viewCart();

    await cart.assertContainsProduct(productName);
    expect(await cart.itemCount()).toBe(1);
  });

  test('multiple products appear correctly in cart', async ({
    products,
    cart,
  }) => {
    await products.goto();

    const first = await products.addNthProductToCart(0);
    await products.continueShopping();

    const second = await products.addNthProductToCart(1);
    await products.viewCart();

    await cart.assertContainsProduct(first);
    await cart.assertContainsProduct(second);
    expect(await cart.itemCount()).toBe(2);
  });

});
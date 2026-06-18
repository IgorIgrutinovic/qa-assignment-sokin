import { Page, Locator, expect } from '@playwright/test';

export class ProductsPage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
  }

  async goto() {
    await this.page.goto('/products');
    await expect(this.page.getByRole('heading', { name: /All Products/i })).toBeVisible();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await expect(this.page.getByRole('heading', { name: /Searched Products/i })).toBeVisible();
  }

  /**
   * Hovers the Nth product and clicks its overlay "Add to cart".
   * Returns the product name so the test can assert on it later.
   */
  async addNthProductToCart(index: number): Promise<string> {
    const card = this.productCards.nth(index);
    await card.scrollIntoViewIfNeeded();
    const name = (await card.locator('.productinfo p').first().innerText()).trim();
    await card.hover();
    // The overlay holds a second "Add to cart" anchor; target the overlay one.
    await card.locator('.product-overlay .add-to-cart').click();
    return name;
  }

  /** After adding, the modal offers "Continue Shopping" or "View Cart". */
  async continueShopping() {
    await this.page.getByRole('button', { name: /Continue Shopping/i }).click();
  }

  async viewCart() {
    await this.page.getByRole('link', { name: /View Cart/i }).click();
  }
}

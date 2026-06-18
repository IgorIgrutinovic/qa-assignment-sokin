import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  readonly rows: Locator;
  readonly proceedToCheckout: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.locator('#cart_info_table tbody tr');
    // The Proceed-To-Checkout control is an <a class="check_out"> whose href/role
    // varies by login state, so target it by its stable class instead of role.
    this.proceedToCheckout = page.locator('a.check_out');
  }

  async goto() {
    await this.page.goto('/view_cart');
  }

  async assertContainsProduct(name: string) {
    await expect(this.page.getByRole('cell', { name }).first()).toBeVisible();
  }

  async itemCount(): Promise<number> {
    return this.rows.count();
  }

  /**
   * Clicks Proceed To Checkout. If the user is not logged in the site shows a
   * "Register / Login" modal; pass requiresLogin=true to handle that path.
   */
  async checkout() {
    await this.proceedToCheckout.click();
  }
}

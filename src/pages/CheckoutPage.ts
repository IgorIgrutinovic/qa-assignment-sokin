import { Page, expect } from '@playwright/test';
import { TestUser } from '../data/user.js';

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  async assertAddressShown(user: TestUser) {
    // Delivery address block should reflect the registered user's details.
    const addressBlock = this.page.locator('#address_delivery');
    await expect(addressBlock).toContainText(user.firstname);
    await expect(addressBlock).toContainText(user.city);
  }

  async addOrderComment(comment: string) {
    await this.page.locator('textarea[name="message"]').fill(comment);
  }

  async placeOrder() {
    await this.page.getByRole('link', { name: /Place Order/i }).click();
  }

  /** Fills the payment form and submits. Card data is fake test data. */
  async pay(nameOnCard: string) {
    await this.page.locator('[data-qa="name-on-card"]').fill(nameOnCard);
    await this.page.locator('[data-qa="card-number"]').fill('4111111111111111');
    await this.page.locator('[data-qa="cvc"]').fill('123');
    await this.page.locator('[data-qa="expiry-month"]').fill('12');
    await this.page.locator('[data-qa="expiry-year"]').fill('2030');
    await this.page.locator('[data-qa="pay-button"]').click();
  }

  async assertOrderConfirmed() {
    await expect(this.page.getByText(/Order Placed!/i)).toBeVisible();
    await expect(
      this.page.getByText(/Congratulations! Your order has been confirmed!/i),
    ).toBeVisible();
  }
}

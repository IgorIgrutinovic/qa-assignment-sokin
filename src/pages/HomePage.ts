import { Page, Locator, expect } from '@playwright/test';

export class HomePage {
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.signupLoginLink = page.getByRole('link', { name: /Signup \/ Login/ });
    this.logoutLink = page.getByRole('link', { name: /Logout/ });
    this.deleteAccountLink = page.getByRole('link', { name: /Delete Account/ });
    this.productsLink = page.getByRole('link', { name: /Products/ });
    this.cartLink = page.getByRole('link', { name: /Cart/ });
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.page).toHaveTitle(/Automation Exercise/);
  }

  /** The header shows "Logged in as <name>" only when authenticated. */
  async assertLoggedInAs(name: string) {
    await expect(this.page.getByText(`Logged in as ${name}`)).toBeVisible();
  }

  async assertLoggedOut() {
    await expect(this.signupLoginLink).toBeVisible();
  }

  async logout() {
    await this.logoutLink.click();
  }

  /** Deletes the current account and confirms the "Account Deleted!" page. */
  async deleteAccount() {
    await this.deleteAccountLink.click();
    await expect(this.page.getByText(/Account Deleted!/i)).toBeVisible();
    await this.page.getByRole('link', { name: /Continue/ }).click();
  }
}

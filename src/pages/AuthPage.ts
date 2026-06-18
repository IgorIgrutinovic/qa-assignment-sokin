import { Page, expect } from '@playwright/test';
import { TestUser } from '../data/user.js';

/** Drives /login (both the signup-start and login forms) and /signup. */
export class AuthPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/login');
    await expect(this.page.getByRole('heading', { name: /New User Signup!/i })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: /Login to your account/i })).toBeVisible();
  }

  /** Step 1 of signup: enter name + email and continue to the details form. */
  async startSignup(name: string, email: string) {
    await this.page.locator('[data-qa="signup-name"]').fill(name);
    await this.page.locator('[data-qa="signup-email"]').fill(email);
    await this.page.locator('[data-qa="signup-button"]').click();
    await expect(this.page.getByText(/Enter Account Information/i)).toBeVisible();
  }

  /** Step 2 of signup: fill the full account-details form and submit. */
  async completeAccountDetails(user: TestUser) {
    await this.page.locator(`#id_gender${user.title === 'Mr' ? 1 : 2}`).check();
    await this.page.locator('[data-qa="password"]').fill(user.password);
    await this.page.locator('[data-qa="days"]').selectOption(user.birth_date);
    await this.page.locator('[data-qa="months"]').selectOption(user.birth_month);
    await this.page.locator('[data-qa="years"]').selectOption(user.birth_year);
    await this.page.locator('#newsletter').check();
    await this.page.locator('[data-qa="first_name"]').fill(user.firstname);
    await this.page.locator('[data-qa="last_name"]').fill(user.lastname);
    await this.page.locator('[data-qa="company"]').fill(user.company);
    await this.page.locator('[data-qa="address"]').fill(user.address1);
    await this.page.locator('[data-qa="address2"]').fill(user.address2);
    await this.page.locator('[data-qa="country"]').selectOption(user.country);
    await this.page.locator('[data-qa="state"]').fill(user.state);
    await this.page.locator('[data-qa="city"]').fill(user.city);
    await this.page.locator('[data-qa="zipcode"]').fill(user.zipcode);
    await this.page.locator('[data-qa="mobile_number"]').fill(user.mobile_number);
    await this.page.locator('[data-qa="create-account"]').click();
  }

  /** Confirms the "Account Created!" page and continues into the logged-in app. */
  async confirmAccountCreated() {
    await expect(this.page.getByText(/Account Created!/i)).toBeVisible();
    await this.page.locator('[data-qa="continue-button"]').click();
  }

  /** End-to-end registration: returns once the user is created and logged in. */
  async register(user: TestUser) {
    await this.goto();
    await this.startSignup(user.name, user.email);
    await this.completeAccountDetails(user);
    await this.confirmAccountCreated();
  }

  async login(email: string, password: string) {
    await this.page.locator('[data-qa="login-email"]').fill(email);
    await this.page.locator('[data-qa="login-password"]').fill(password);
    await this.page.locator('[data-qa="login-button"]').click();
  }

  async assertLoginError() {
    await expect(
      this.page.getByText(/Your email or password is incorrect!/i),
    ).toBeVisible();
  }
}

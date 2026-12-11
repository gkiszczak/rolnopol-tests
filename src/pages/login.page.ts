import type { Locator, Page } from '@playwright/test';
import type { UserCredentials } from '@api/schemas/user.schema';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  readonly path = '/login.html';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.getByTestId('login-form');
    this.emailInput = form.getByLabel('Email');
    this.passwordInput = form.getByLabel('Password');
    this.submitButton = form.getByRole('button', { name: 'Login' });
  }

  async login({ email, password }: Pick<UserCredentials, 'email' | 'password'>): Promise<void> {
    await this.waitForAppReady();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

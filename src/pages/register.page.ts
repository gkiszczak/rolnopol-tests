import type { Locator, Page } from '@playwright/test';
import type { UserCredentials } from '@api/schemas/user.schema';
import { BasePage } from './base.page';

export class RegisterPage extends BasePage {
  readonly path = '/register.html';

  readonly emailInput: Locator;
  readonly displayNameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.getByTestId('register-form');
    this.emailInput = form.getByLabel('Email');
    this.displayNameInput = form.getByLabel('Display Name');
    this.passwordInput = form.getByLabel('Password');
    this.submitButton = form.getByRole('button', { name: 'Create Account' });
  }

  async register(user: UserCredentials): Promise<void> {
    await this.waitForAppReady();
    await this.emailInput.fill(user.email);
    if (user.displayedName) {
      await this.displayNameInput.fill(user.displayedName);
    }
    await this.passwordInput.fill(user.password);
    await this.submitButton.click();
  }
}

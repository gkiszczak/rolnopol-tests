import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
  readonly path = '/profile.html';

  readonly content: Locator;
  readonly displayedName: Locator;
  readonly email: Locator;

  constructor(page: Page) {
    super(page);
    this.content = page.getByTestId('profile-content');
    this.displayedName = this.content.getByTestId('displayed-name');
    this.email = this.content.getByTestId('email-value');
  }
}

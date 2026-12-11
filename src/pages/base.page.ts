import type { Page } from '@playwright/test';
import { Toast } from './components/toast.component';

interface RolnopolWindow {
  App?: { isInitialized?: boolean };
}

/** Common contract of every page object: its URL, how to open it, and the toasts shared by all pages. */
export abstract class BasePage {
  abstract readonly path: string;
  readonly toast: Toast;

  constructor(readonly page: Page) {
    this.toast = new Toast(page.locator('.notifications-container'));
  }

  async open(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitForAppReady();
  }

  /**
   * The frontend binds form handlers only after its async bootstrap (`App.init()`) finishes.
   * Interacting earlier makes the browser submit forms natively (e.g. GET with the password in the URL),
   * so every interaction that depends on page JS should wait for this first.
   */
  async waitForAppReady(): Promise<void> {
    await this.page.waitForFunction(() => (window as unknown as RolnopolWindow).App?.isInitialized === true);
  }
}

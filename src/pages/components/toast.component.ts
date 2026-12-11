import type { Locator } from '@playwright/test';

/** Global notification toasts (role="alert", titled "Success") shown by every page. */
export class Toast {
  readonly success: Locator;

  constructor(readonly root: Locator) {
    this.success = root.getByRole('alert').filter({ hasText: 'Success' });
  }
}

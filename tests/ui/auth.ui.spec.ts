import { expect, test } from '@fixtures/index';
import { messages } from '@data/static/messages';

test.describe('Authentication UI', { tag: ['@ui', '@auth'] }, () => {
  test(
    'visitor registers, logs in and sees own profile',
    { tag: '@smoke' },
    async ({ page, newUser, registerPage, loginPage, profilePage }) => {
      await test.step('register a new account', async () => {
        await registerPage.open();
        await registerPage.register(newUser);
        await expect(registerPage.toast.success).toContainText(messages.auth.registrationSuccess);
      });

      await test.step('app sends the new farmer to the login page', async () => {
        await expect(page).toHaveURL(/\/login\.html$/);
      });

      await test.step('log in with the new credentials', async () => {
        await loginPage.login(newUser);
        await expect(page).toHaveURL(/\/profile\.html$/);
      });

      await test.step('profile shows the data given at registration', async () => {
        await expect(profilePage.email).toHaveText(newUser.email);
        await expect(profilePage.displayedName).toHaveText(newUser.displayedName);
      });
    },
  );
});

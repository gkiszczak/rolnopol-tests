import { env } from '@config/env';
import { FarmPage } from '@pages/farm.page';
import { LoginPage } from '@pages/login.page';
import { ProfilePage } from '@pages/profile.page';
import { RegisterPage } from '@pages/register.page';
import { apiTest, type TestUser } from './api.fixture';

export interface PageFixtures {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  profilePage: ProfilePage;
  farmPage: FarmPage;
  /**
   * A fresh user whose session is already in the browser (auth cookie injected),
   * so UI tests skip the login form unless the login itself is under test.
   */
  loggedInUser: TestUser;
}

export const pagesTest = apiTest.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  farmPage: async ({ page }, use) => {
    await use(new FarmPage(page));
  },

  loggedInUser: async ({ registeredUser, context }, use) => {
    // Same cookies the app ends up with after a form login: the backend sets the token and
    // login time, the frontend (AuthService._setSession) adds the "is logged" flag and user label.
    const { token, user } = registeredUser;
    const cookies = {
      rolnopolToken: token,
      rolnopolLoginTime: new Date().toISOString(),
      rolnopolIsLogged: 'true',
      rolnopolUserLabel: user.displayedName ?? user.email,
      rolnopolUserId: String(user.id),
    };
    await context.addCookies(
      Object.entries(cookies).map(([name, value]) => ({ name, value, url: env.baseUrl })),
    );
    await use(registeredUser);
  },
});

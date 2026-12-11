import { test as base } from '@playwright/test';
import { RolnopolApi } from '@api/rolnopol-api';
import { successEnvelope } from '@api/schemas/common.schema';
import { authDataSchema, type User, type UserCredentials } from '@api/schemas/user.schema';
import { buildUser } from '@data/factories/user.factory';

export interface TestUser {
  credentials: Required<UserCredentials>;
  user: User;
  token: string;
  /** API client already authenticated as this user */
  api: RolnopolApi;
}

export interface ApiFixtures {
  /** Unauthenticated API client */
  api: RolnopolApi;
  /** Registers a fresh user via API (fast test-data setup). */
  createUser: (overrides?: Partial<UserCredentials>) => Promise<TestUser>;
  /** A fresh, registered user (shortcut for `createUser()`) */
  registeredUser: TestUser;
  /** Valid data of a user that does NOT exist yet - for tests that register through the UI. */
  newUser: Required<UserCredentials>;
}

interface InternalFixtures {
  /** Every account a test may have created; all of them are deleted after the test. */
  usersToCleanUp: Required<UserCredentials>[];
}

export const apiTest = base.extend<ApiFixtures & InternalFixtures>({
  api: async ({ request }, use) => {
    await use(new RolnopolApi(request));
  },

  usersToCleanUp: async ({ api }, use) => {
    const users: Required<UserCredentials>[] = [];
    await use(users);

    // Teardown: leave the shared database as we found it. The app keeps one session per user
    // (every login revokes the previous token), so log in again instead of reusing a stored token.
    for (const credentials of users) {
      const login = await api.auth.login(credentials);
      if (login.status !== 200) continue; // never registered, or already deleted by the test
      const { data } = login.parse(successEnvelope(authDataSchema));
      const res = await api.as(data.token).users.deleteProfile();
      if (res.status !== 200) {
        console.warn(`Cleanup: could not delete ${credentials.email} (HTTP ${res.status})`);
      }
    }
  },

  createUser: async ({ api, usersToCleanUp }, use) => {
    await use(async (overrides) => {
      const credentials = buildUser(overrides);
      usersToCleanUp.push(credentials);
      const response = await api.auth.register(credentials);
      if (response.status !== 201) {
        throw new Error(
          `Test data setup failed: register returned ${response.status} ${JSON.stringify(response.body)}`,
        );
      }
      const { data } = response.parse(successEnvelope(authDataSchema));
      return { credentials, user: data.user, token: data.token, api: api.as(data.token) };
    });
  },

  registeredUser: async ({ createUser }, use) => {
    await use(await createUser());
  },

  newUser: async ({ usersToCleanUp }, use) => {
    const credentials = buildUser();
    usersToCleanUp.push(credentials);
    await use(credentials);
  },
});

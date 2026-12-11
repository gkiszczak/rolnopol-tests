import { expect } from '@playwright/test';
import { ApiMock } from '@mocks/api-mock';
import { pagesTest } from './pages.fixture';

interface MockFixtures {
  apiMock: ApiMock;
}

/** The one `test` every spec imports: API clients + test data + page objects + mocks. */
export const test = pagesTest.extend<MockFixtures>({
  apiMock: async ({ page }, use) => {
    await use(new ApiMock(page));
  },
});

export { expect };
export type { TestUser } from './api.fixture';

import type { Page, Request } from '@playwright/test';
import type { Field } from '@api/schemas/field.schema';
import { env } from '@config/env';
import { successBody } from './envelopes';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface MockedResponse {
  status?: number;
  body: object;
}

/**
 * Network-level backend stub for frontend integration tests.
 * Only the endpoint under test is replaced; everything else still hits the real app,
 * so the page runs with its real JS, HTML and CSS.
 */
export class ApiMock {
  constructor(private readonly page: Page) {}

  /** Stubs `METHOD /api/v1<path>` and returns the list of intercepted requests for assertions. */
  async on(method: Method, path: string, response: MockedResponse): Promise<Request[]> {
    const calls: Request[] = [];
    const endpoint = env.apiPrefix + path;
    await this.page.route(
      (url) => url.pathname === endpoint,
      async (route) => {
        if (route.request().method() !== method) {
          await route.fallback();
          return;
        }
        calls.push(route.request());
        await route.fulfill({ status: response.status ?? 200, json: response.body });
      },
    );
    return calls;
  }

  // ---- domain-level shortcuts, so tests read as scenarios, not as HTTP plumbing ----

  fieldsAre(fields: Field[]): Promise<Request[]> {
    return this.on('GET', '/fields', { body: successBody(fields) });
  }
}

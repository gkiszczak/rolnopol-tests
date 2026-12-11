import type { APIResponse } from '@playwright/test';
import type { z } from 'zod';

/**
 * Thin, typed view of an HTTP response. The body is read once, so tests can assert on
 * status and payload without awaiting again, and parse it against a contract schema.
 */
export class ApiResponse {
  private constructor(
    readonly status: number,
    readonly headers: Record<string, string>,
    readonly body: unknown,
  ) {}

  static async from(response: APIResponse): Promise<ApiResponse> {
    const text = await response.text();
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      // non-JSON body (HTML error page etc.) - keep raw text for diagnostics
    }
    return new ApiResponse(response.status(), response.headers(), body);
  }

  /** Validates the body against a zod schema; a failure lists every contract violation. */
  parse<T extends z.ZodType>(schema: T): z.infer<T> {
    const result = schema.safeParse(this.body);
    if (!result.success) {
      throw new Error(
        `Response (HTTP ${this.status}) does not match the expected contract:\n` +
          `${result.error.issues.map((i) => `  - ${i.path.join('.') || '<root>'}: ${i.message}`).join('\n')}\n` +
          `Body: ${JSON.stringify(this.body, null, 2)}`,
      );
    }
    return result.data;
  }
}

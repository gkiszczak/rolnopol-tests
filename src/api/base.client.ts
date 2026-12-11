import type { APIRequestContext } from '@playwright/test';
import { env } from '@config/env';
import { ApiResponse } from './api-response';

type Body = Record<string, unknown> | object;

/**
 * Base for all endpoint clients: knows the API prefix and how to authenticate.
 * Clients are stateless apart from the (optional) bearer token.
 */
export abstract class BaseClient {
  constructor(
    protected readonly request: APIRequestContext,
    protected readonly token?: string,
  ) {}

  protected get(path: string): Promise<ApiResponse> {
    return this.send('GET', path);
  }

  protected post(path: string, data?: Body): Promise<ApiResponse> {
    return this.send('POST', path, data);
  }

  protected put(path: string, data?: Body): Promise<ApiResponse> {
    return this.send('PUT', path, data);
  }

  protected delete(path: string, data?: Body): Promise<ApiResponse> {
    return this.send('DELETE', path, data);
  }

  private async send(method: string, path: string, data?: Body): Promise<ApiResponse> {
    const response = await this.request.fetch(`${env.apiPrefix}${path}`, {
      method,
      data,
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
    });
    return ApiResponse.from(response);
  }
}

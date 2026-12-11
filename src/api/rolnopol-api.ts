import type { APIRequestContext } from '@playwright/test';
import { AuthClient } from './clients/auth.client';
import { FieldsClient } from './clients/fields.client';
import { UsersClient } from './clients/users.client';

/**
 * Single entry point to the Rolnopol REST API.
 * `api.as(token)` returns a copy authenticated as a given user.
 */
export class RolnopolApi {
  readonly auth: AuthClient;
  readonly users: UsersClient;
  readonly fields: FieldsClient;

  constructor(
    private readonly request: APIRequestContext,
    readonly token?: string,
  ) {
    this.auth = new AuthClient(request, token);
    this.users = new UsersClient(request, token);
    this.fields = new FieldsClient(request, token);
  }

  as(token: string): RolnopolApi {
    return new RolnopolApi(this.request, token);
  }
}

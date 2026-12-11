import type { UserCredentials } from '@api/schemas/user.schema';
import type { ApiResponse } from '../api-response';
import { BaseClient } from '../base.client';

export class AuthClient extends BaseClient {
  register(user: UserCredentials): Promise<ApiResponse> {
    return this.post('/register', user);
  }

  login(credentials: Pick<UserCredentials, 'email' | 'password'>): Promise<ApiResponse> {
    return this.post('/login', credentials);
  }
}

import type { ApiResponse } from '../api-response';
import { BaseClient } from '../base.client';

export class UsersClient extends BaseClient {
  getProfile(): Promise<ApiResponse> {
    return this.get('/users/profile');
  }

  deleteProfile(): Promise<ApiResponse> {
    return this.delete('/users/profile');
  }
}

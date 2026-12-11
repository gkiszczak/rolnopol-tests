import type { NewField } from '@api/schemas/field.schema';
import type { ApiResponse } from '../api-response';
import { BaseClient } from '../base.client';

export class FieldsClient extends BaseClient {
  list(): Promise<ApiResponse> {
    return this.get('/fields');
  }

  create(field: NewField): Promise<ApiResponse> {
    return this.post('/fields', field);
  }

  remove(id: number): Promise<ApiResponse> {
    return this.delete(`/fields/${id}`);
  }
}

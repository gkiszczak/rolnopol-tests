import { successEnvelope } from '@api/schemas/common.schema';
import { fieldSchema } from '@api/schemas/field.schema';
import { buildNewField } from '@data/factories/field.factory';
import { expect, test } from '@fixtures/index';

test.describe('Fields API', { tag: ['@api', '@fields'] }, () => {
  test(
    'farmer manages the lifecycle of a field: create -> list -> delete',
    { tag: '@smoke' },
    async ({ registeredUser }) => {
      const { api, user } = registeredUser;
      const newField = buildNewField();

      // create
      const created = await api.fields.create(newField);
      expect(created.status).toBe(201);
      const { data: field } = created.parse(successEnvelope(fieldSchema));
      expect(field).toMatchObject({ ...newField, userId: user.id });

      // list (asserting on "our" record only - see README, known defects: user ids are reused)
      const listed = (await api.fields.list()).parse(successEnvelope(fieldSchema.array()));
      expect(listed.data).toContainEqual(field);

      // delete
      const removed = await api.fields.remove(field.id);
      expect(removed.status).toBe(200);
      const afterDelete = (await api.fields.list()).parse(successEnvelope(fieldSchema.array()));
      expect(afterDelete.data.map((f) => f.id)).not.toContain(field.id);
    },
  );
});

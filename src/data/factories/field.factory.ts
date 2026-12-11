import { faker } from '@faker-js/faker';
import type { Field, NewField } from '@api/schemas/field.schema';

/** A valid field as a user would type it in (UI rules: name 2-32 chars, 0 < area <= 10 000 ha). */
export function buildNewField(overrides: Partial<NewField> = {}): NewField {
  return {
    name: `Pole ${faker.word.noun({ length: { min: 3, max: 10 } })} ${faker.string.numeric(4)}`,
    area: faker.number.float({ min: 0.5, max: 500, fractionDigits: 1 }),
    ...overrides,
  };
}

/** A field as returned by the API - used to build mocked backend responses. */
export function buildField(overrides: Partial<Field> = {}): Field {
  return {
    id: faker.number.int({ min: 1000, max: 99_999 }),
    userId: faker.number.int({ min: 1000, max: 99_999 }),
    ...buildNewField(),
    ...overrides,
  };
}

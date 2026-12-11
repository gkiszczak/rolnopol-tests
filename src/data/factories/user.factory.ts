import { randomUUID } from 'node:crypto';
import { faker } from '@faker-js/faker';
import type { UserCredentials } from '@api/schemas/user.schema';

/**
 * Builds a unique, valid user. Uniqueness (uuid in the e-mail) is what makes tests safe to run
 * in parallel and repeatedly against the same, non-reset database.
 */
export function buildUser(overrides: Partial<UserCredentials> = {}): Required<UserCredentials> {
  // app rule: letters, digits, spaces, "-" and "_" only, 3-20 chars
  const firstName = faker.person.firstName().replace(/[^A-Za-z]/g, '');
  return {
    email: `qa.${randomUUID().slice(0, 13)}@rolnopol.test`.toLowerCase(),
    displayedName: `${firstName} ${faker.string.alpha(4)}`.slice(0, 20),
    password: `Qa!${faker.string.alphanumeric(10)}1`,
    ...overrides,
  };
}

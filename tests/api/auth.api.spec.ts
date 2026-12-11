import { successEnvelope } from '@api/schemas/common.schema';
import { authDataSchema, userSchema } from '@api/schemas/user.schema';
import { expect, test } from '@fixtures/index';

test.describe('Authentication API', { tag: ['@api', '@auth'] }, () => {
  test(
    'new farmer can register, log in and read own profile',
    { tag: '@smoke' },
    async ({ api, createUser }) => {
      const farmer = await createUser();

      const login = await api.auth.login(farmer.credentials);
      expect(login.status).toBe(200);
      const { data: session } = login.parse(successEnvelope(authDataSchema));
      expect(session.user).toMatchObject({
        id: farmer.user.id,
        email: farmer.credentials.email,
        isActive: true,
      });

      const profile = await api.as(session.token).users.getProfile();
      expect(profile.status).toBe(200);
      const { data: me } = profile.parse(successEnvelope(userSchema));
      expect(me).toMatchObject({
        id: farmer.user.id,
        email: farmer.credentials.email,
        displayedName: farmer.credentials.displayedName,
      });
      expect(JSON.stringify(me), 'profile must never expose the password').not.toContain(
        farmer.credentials.password,
      );
    },
  );
});

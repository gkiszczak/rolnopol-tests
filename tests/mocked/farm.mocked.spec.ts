import { buildField } from '@data/factories/field.factory';
import { expect, test } from '@fixtures/index';

/**
 * The farm page with a real session but a mocked GET /fields - deterministic data lets us
 * assert exactly how the frontend renders and aggregates what the backend returns.
 */
test.describe('Farm page with mocked fields data', { tag: ['@mock', '@fields'] }, () => {
  // the page requires a real session; only the fields data is stubbed
  test.beforeEach(({ loggedInUser }) => {
    expect(loggedInUser.token).toBeTruthy();
  });

  test('renders every field returned by the API and sums up the total area', async ({
    apiMock,
    farmPage,
  }) => {
    const fields = [
      buildField({ name: 'Pole Północne', area: 12.5 }),
      buildField({ name: 'Sad Jabłkowy', area: 7 }),
      buildField({ name: 'Łąka', area: 30.5 }),
    ];
    await apiMock.fieldsAre(fields);

    await farmPage.open();

    await expect(farmPage.fields.cards()).toHaveCount(fields.length);
    for (const field of fields) {
      await expect(farmPage.fields.card(field.name)).toContainText(`${field.area} ha`);
    }
    await expect(farmPage.totalFields).toHaveText(String(fields.length));
    await expect(farmPage.totalArea).toHaveText('50.0');
  });
});

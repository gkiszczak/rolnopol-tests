import { successEnvelope } from '@api/schemas/common.schema';
import { fieldSchema } from '@api/schemas/field.schema';
import { buildNewField } from '@data/factories/field.factory';
import { expect, test } from '@fixtures/index';

test.describe('Farm management UI', { tag: ['@ui', '@fields'] }, () => {
  test(
    'farmer adds a field and it is listed and stored on the backend',
    { tag: '@smoke' },
    async ({ page, loggedInUser, farmPage }) => {
      const field = buildNewField({ area: 42.5 });

      await farmPage.open();

      await test.step('add a field through the modal form', async () => {
        const modal = await farmPage.openAddFieldModal();
        await modal.submit(field);
        await expect(modal.root).toBeHidden();
      });

      await test.step('the new field is listed with its area', async () => {
        await expect(farmPage.fields.card(field.name)).toContainText(`${field.area} ha`);
      });

      const stored = await test.step('the backend persisted exactly what the farmer typed', async () => {
        const { data } = (await loggedInUser.api.fields.list()).parse(successEnvelope(fieldSchema.array()));
        expect(data).toContainEqual(expect.objectContaining({ name: field.name, area: field.area }));
        return data;
      });

      await test.step('farm statistics match the backend after reload', async () => {
        // header stats are computed once on page load (they do not refresh after adding) - see README
        await page.reload();
        const expectedArea = stored.reduce((sum, f) => sum + f.area, 0);
        await expect(farmPage.totalFields).toHaveText(String(stored.length));
        await expect(farmPage.totalArea).toHaveText(expectedArea.toFixed(1));
      });
    },
  );
});

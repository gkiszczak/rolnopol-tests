import type { Locator } from '@playwright/test';
import type { NewField } from '@api/schemas/field.schema';

/** "Add Field" modal on the farm (staff & fields) page. */
export class AddFieldModal {
  readonly nameInput: Locator;
  readonly areaInput: Locator;
  readonly submitButton: Locator;

  constructor(readonly root: Locator) {
    this.nameInput = root.getByLabel('Field Name');
    this.areaInput = root.getByLabel('Area (ha)');
    this.submitButton = root.getByRole('button', { name: 'Add Field' });
  }

  async fill({ name, area }: NewField): Promise<void> {
    await this.nameInput.fill(name);
    await this.areaInput.fill(String(area));
  }

  async submit(field: NewField): Promise<void> {
    await this.fill(field);
    await this.submitButton.click();
  }
}

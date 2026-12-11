import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { AddFieldModal } from './components/add-field-modal.component';
import { FieldsSection } from './components/fields-section.component';

/** Staff & Fields - "Main" tab: the farmer's fields, staff and animals. */
export class FarmPage extends BasePage {
  readonly path = '/staff-fields-main.html';

  readonly fields: FieldsSection;
  readonly addFieldModal: AddFieldModal;
  readonly totalFields: Locator;
  readonly totalArea: Locator;

  constructor(page: Page) {
    super(page);
    // Headings start with a Font Awesome glyph that ends up in the accessible name (e.g. " Fields"),
    // hence a regex anchored at the end instead of an exact name.
    this.fields = new FieldsSection(
      page.locator('.profile-card-modern').filter({ has: page.getByRole('heading', { name: /\bFields$/ }) }),
    );
    // the modal is hidden until opened, so its heading must be matched with includeHidden
    this.addFieldModal = new AddFieldModal(
      page
        .locator('.modal')
        .filter({ has: page.getByRole('heading', { name: /\bAdd Field$/, includeHidden: true }) }),
    );
    this.totalFields = this.headerStat('Fields');
    this.totalArea = this.headerStat('Area (ha)');
  }

  /** Value of a header statistic, found by its visible label. */
  private headerStat(label: string): Locator {
    return this.page
      .locator('.stat-item')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .locator('.stat-number');
  }

  async openAddFieldModal(): Promise<AddFieldModal> {
    // The page binds its modal handlers only after loading fields, staff and animals, and exposes
    // no "ready" signal for that - so retry the click until the modal really opens.
    await expect(async () => {
      await this.fields.addFieldButton.click();
      await expect(this.addFieldModal.root).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 10_000 });
    return this.addFieldModal;
  }
}

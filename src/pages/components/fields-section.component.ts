import type { Locator } from '@playwright/test';

/** "Fields" card on the farm page: the list of fields and the "Add Field" button. */
export class FieldsSection {
  readonly list: Locator;
  readonly addFieldButton: Locator;

  constructor(readonly root: Locator) {
    this.list = root.getByRole('list');
    this.addFieldButton = root.getByRole('button', { name: 'Add Field' });
  }

  /**
   * Field cards only - excludes placeholder rows such as "No fields found.".
   * The icon-only delete button gets its accessible name from an icon glyph, so its title is the stable hook.
   */
  cards(): Locator {
    return this.list.getByRole('listitem').filter({ has: this.root.page().getByTitle('Delete Field') });
  }

  card(name: string): Locator {
    return this.cards().filter({ has: this.root.page().getByText(name, { exact: true }) });
  }
}

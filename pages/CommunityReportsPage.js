const COLUMNS = { canal: 1, title: 2, type: 3, submittedBy: 4, status: 5, date: 6 };

class CommunityReportsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Community Reports' }).first();
    this.summary = page.getByText(/\d+ report\(s\)/);

    // Filters (falls back to position if the labels aren't linked to the dropdowns)
    this.statusFilter = page.getByLabel('Status', { exact: true }).or(page.getByRole('combobox').nth(0));
    this.typeFilter = page.getByLabel('Report type', { exact: true }).or(page.getByRole('combobox').nth(1));
    this.applyButton = page.getByRole('button', { name: 'Apply filters' });
    this.resetButton = page
      .getByRole('button', { name: 'Reset' })
      .or(page.getByRole('link', { name: 'Reset' }));

    this.table = page.getByRole('table');
    this.dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  }

  async goto() {
    await this.page.goto('/Reports');
  }

  async filterByStatus(label) {
    await this.statusFilter.selectOption({ label });
    await this.applyButton.click();
  }

  async filterByType(label) {
    await this.typeFilter.selectOption({ label });
    await this.applyButton.click();
  }

  async reset() {
    await this.resetButton.click();
  }

  // Rows whose Status / Type cell is NOT the given value (used to prove a filter worked)
  rowsWithoutStatus(status) {
    return this.dataRows.filter({ hasNot: this.page.getByRole('cell', { name: status, exact: true }) });
  }

  rowsWithoutType(type) {
    return this.dataRows.filter({ hasNot: this.page.getByRole('cell', { name: type, exact: true }) });
  }

  cell(row, column) {
    return row.getByRole('cell').nth(COLUMNS[column]);
  }

  viewButton(row) {
    const actions = row.getByRole('cell').last();
    return actions.getByRole('link').or(actions.getByRole('button'));
  }
}

module.exports = { CommunityReportsPage };
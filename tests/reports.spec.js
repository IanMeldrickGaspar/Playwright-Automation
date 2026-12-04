const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { CommunityReportsPage } = require('../pages/CommunityReportsPage');
const { accounts } = require('../utils/testData');

test.describe('Community Reports - admin', () => {
  let reports;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).login(accounts.admin.id, accounts.admin.pw);
    reports = new CommunityReportsPage(page);
    await reports.goto();
  });

  test('page loads with filters and report table', async () => {
    await expect(reports.heading).toBeVisible();
    await expect(reports.statusFilter).toBeVisible();
    await expect(reports.typeFilter).toBeVisible();
    await expect(reports.applyButton).toBeVisible();
    await expect(reports.table).toBeVisible();
    await expect(reports.dataRows.first()).toBeVisible();
  });

  test('report count in the summary matches the table rows', async () => {
    await expect(reports.summary).toBeVisible();
    const text = await reports.summary.textContent();
    const total = Number(text.match(/(\d+) report/)[1]);
    await expect(reports.dataRows).toHaveCount(total);
  });

  test('filtering by status shows only that status', async () => {
    await reports.filterByStatus('Pending');
    await expect(reports.rowsWithoutStatus('Pending')).toHaveCount(0);
    await expect(reports.dataRows.first()).toBeVisible();
  });

  test('filtering by report type shows only that type', async () => {
    await reports.filterByType('Flooding');
    await expect(reports.rowsWithoutType('Flooding')).toHaveCount(0);
    await expect(reports.dataRows.first()).toBeVisible();
  });

  test('Reset restores the full list', async () => {
    const totalBefore = await reports.dataRows.count();
    await reports.filterByStatus('Pending');
    await expect(reports.rowsWithoutStatus('Pending')).toHaveCount(0);
    await reports.reset();
    await expect(reports.dataRows).toHaveCount(totalBefore);
  });

  test('view button opens the selected report', async ({ page }) => {
    const firstRow = reports.dataRows.first();
    const title = (await reports.cell(firstRow, 'title').textContent()).trim();
    await reports.viewButton(firstRow).click();

    await expect(page).not.toHaveURL(/\/Reports\/?(\?.*)?$/);
    await expect(page.getByText(title).first()).toBeVisible();
  });
});

test('Community Reports - LGU can open the page', async ({ page }) => {
  await new LoginPage(page).login(accounts.lgu.id, accounts.lgu.pw);
  const reports = new CommunityReportsPage(page);
  await reports.goto();
  await expect(reports.heading).toBeVisible();
  await expect(reports.table).toBeVisible();
});

test('Community Reports - resident is blocked', async ({ page }) => {
  test.fail(true, 'Known defect: a resident can open /Reports directly by URL');

  await new LoginPage(page).login(accounts.user.id, accounts.user.pw);
  const reports = new CommunityReportsPage(page);
  await reports.goto();

  await expect(page).not.toHaveURL(/\/Reports/);
  await expect(reports.heading).toBeHidden();
});
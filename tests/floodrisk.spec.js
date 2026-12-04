const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { FloodRiskPage } = require('../pages/FloodRiskPage');
const { accounts } = require('../utils/testData');

async function openFloodRisk(page, account) {
  await new LoginPage(page).login(account.id, account.pw);
  const floodRisk = new FloodRiskPage(page);
  await floodRisk.goto();
  return floodRisk;
}

test.describe('Flood Risk - resident', () => {
  let floodRisk;

  test.beforeEach(async ({ page }) => {
    floodRisk = await openFloodRisk(page, accounts.user);
  });

  test('shows risk cards with a score and a level', async ({ page }) => {
    await expect(floodRisk.heading).toBeVisible();
    await expect(floodRisk.riskScores.first()).toBeVisible();
    await expect(floodRisk.riskLevels.first()).toBeVisible();
    await expect(floodRisk.newsHeading).toBeVisible();
  });

  test('Details opens the full assessment and history', async ({ page }) => {
    await floodRisk.openFirstDetails();
    await expect(floodRisk.detailsHeading).toBeVisible();
    await expect(floodRisk.latestAssessment).toBeVisible();
    await expect(floodRisk.assessmentHistory).toBeVisible();
    await expect(floodRisk.historyTable).toBeVisible();
    await expect(page.getByText(/Risk Score: \d+\/100/)).toBeVisible();
  });

  test('does not offer Re-assess controls', async ({ page }) => {
    await expect(floodRisk.detailsButtons.first()).toBeVisible();
    await expect(floodRisk.reassessButtons).toHaveCount(0);
    await expect(floodRisk.reassessAllButton).toHaveCount(0);
  });
});

for (const role of ['admin', 'lgu']) {
  test(`Flood Risk - ${role} sees Re-assess controls`, async ({ page }) => {
    const floodRisk = await openFloodRisk(page, accounts[role]);
    await expect(floodRisk.reassessAllButton).toBeVisible();
    await expect(floodRisk.reassessButtons.first()).toBeVisible();
  });
}

test('Flood Risk - admin re-assess shows the new result', async ({ page }) => {
  const floodRisk = await openFloodRisk(page, accounts.admin);
  await floodRisk.reassessFirst();

  await expect(floodRisk.successMessage).toBeVisible();
  await expect(floodRisk.detailsHeading).toBeVisible();

  const message = await floodRisk.successMessage.textContent();
  const [, score, level] = message.match(/Score: (\d+)\/100 \((\w+)\)/);

  await expect(floodRisk.assessmentScoreLine(score)).toBeVisible();
  await expect(floodRisk.assessmentLevelLine(level)).toBeVisible();
});
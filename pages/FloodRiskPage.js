class FloodRiskPage {
  constructor(page) {
    this.page = page;

    // List page
    this.heading = page.getByRole('heading', { name: 'Flood Risk Assessment' }).first();
    this.riskScores = page.getByText(/^\d+\/100$/);
    this.riskLevels = page.getByText(/^(Low|Moderate|High|Critical)$/);
    this.newsHeading = page.getByText('Latest Flood News');
    this.detailsButtons = page
        .getByRole('link', { name: /Details/ })
        .or(page.getByRole('button', { name: /Details/ }));
        this.reassessButtons = page
        .getByRole('button', { name: /Re-assess(?! All)/ })
        .or(page.getByRole('link', { name: /Re-assess(?! All)/ }));
    this.reassessAllButton = page
        .getByRole('button', { name: 'Re-assess All' })
        .or(page.getByRole('link', { name: 'Re-assess All' }));

    // Details page
    this.detailsHeading = page.getByRole('heading', { name: /Talamban-Kalubihan Canal.*Flood Risk/ });
    this.latestAssessment = page.getByText('Latest Assessment');
    this.assessmentHistory = page.getByText('Assessment History');
    this.historyTable = page
        .getByRole('table')
        .filter({ has: page.getByRole('columnheader', { name: /score/i }) });
    this.successMessage = page.getByText(/Risk assessment generated for/);
  }

  async goto() {
    await this.page.goto('/FloodRisk');
  }

  async openFirstDetails() {
    await this.detailsButtons.first().click();
  }

  async reassessFirst() {
    await this.reassessButtons.first().click();
  }

  assessmentScoreLine(score) {
    return this.page.getByText(`Risk Score: ${score}/100`);
  }

  assessmentLevelLine(level) {
    return this.page.getByText(`Risk Level: ${level}`);
  }
}

module.exports = { FloodRiskPage };
class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByLabel(/email|username/i);
    this.passwordInput = page.locator('input[type="password"]');
    this.signInButton = page.getByRole('button', { name: /sign in/i });
  }

  async goto() {
    await this.page.goto('/Account/Login');
  }

  async login(id, pw) {
    await this.goto();
    await this.usernameInput.fill(id);
    await this.passwordInput.fill(pw);
    await this.signInButton.click();
    await this.page.waitForURL((url) => !url.pathname.includes('/Account/Login'));
  }
}

module.exports = { LoginPage };
import { Page, Locator } from '@playwright/test';
export class BasePage {
  readonly page: Page;
  readonly toast: Locator;
  readonly loginLink: Locator;
  readonly signUpLink: Locator;
  readonly dashboardLink: Locator;
  readonly logoutButton: Locator;
  readonly userLabel: Locator;
  constructor(page: Page) {
    this.page = page;
    const nav = page.getByRole('navigation');
    this.toast = page.locator('#toast');
    this.loginLink = nav.getByRole('link', { name: 'Login' });
    this.signUpLink = nav.getByRole('link', { name: 'Sign Up' });
    this.dashboardLink = nav.getByRole('link', { name: 'Dashboard' });
    this.logoutButton = nav.getByRole('button', { name: 'Logout' });
    this.userLabel = nav.locator('.nav-user');
  }
  async open() {
    await this.page.goto('/');
  }
}
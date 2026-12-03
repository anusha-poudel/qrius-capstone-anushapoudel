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
    async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }
  async unlabelledControls() {
    return this.page.locator('input:not([type=hidden]), select, textarea').evaluateAll(function (controls) {
      return controls.filter(function (control) {
        const field = control as HTMLInputElement;
        return !(field.labels && field.labels.length) && !field.getAttribute('aria-label') && !field.getAttribute('aria-labelledby');
      }).map(function (control) {
        return control.id || control.getAttribute('placeholder') || control.tagName;
      });
    });
  }
}
import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { newUser } from '../fixtures/data';
export class RegisterPage extends BasePage {
  readonly heading: Locator;
  readonly form: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly role: Locator;
  readonly phone: Locator;
  readonly submitButton: Locator;
  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Create Account' });
    this.form = page.locator('form');
    this.fullName = page.getByLabel('Full Name');
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.role = page.getByLabel('I am a');
    this.phone = page.getByLabel('Phone');
    this.submitButton = page.getByRole('button', { name: 'Sign Up' });
  }
  async goto() {
    await this.open();
    await this.signUpLink.click();
  }
  async register(user: ReturnType<typeof newUser>) {
    await this.fullName.fill(user.full_name);
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.role.selectOption(user.role);
    await this.phone.fill(user.phone);
    await this.submitButton.click();
  }
  async isFormValid() {
    return this.form.evaluate(function (form: HTMLFormElement) {
      return form.checkValidity();
    });
  }
}
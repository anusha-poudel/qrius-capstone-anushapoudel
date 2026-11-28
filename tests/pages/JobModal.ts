import { Page, Locator } from '@playwright/test';
export class JobModal {
  readonly dialog: Locator;
  readonly title: Locator;
  readonly salary: Locator;
  readonly descriptionHeading: Locator;
  readonly requirementsHeading: Locator;
  readonly coverLetter: Locator;
  readonly applyButton: Locator;
  readonly loginPrompt: Locator;
  readonly closeButton: Locator;
  constructor(page: Page) {
    this.dialog = page.getByRole('dialog');
    this.title = this.dialog.getByRole('heading', { level: 2 });
    this.salary = this.dialog.getByText(/^NPR /);
    this.descriptionHeading = this.dialog.getByRole('heading', { name: 'Description' });
    this.requirementsHeading = this.dialog.getByRole('heading', { name: 'Requirements' });
    this.coverLetter = this.dialog.getByLabel('Cover Letter (optional)');
    this.applyButton = this.dialog.getByRole('button', { name: 'Apply Now' });
    this.loginPrompt = this.dialog.getByRole('link', { name: 'Login as a job seeker' });
    this.closeButton = this.dialog.getByRole('button', { name: 'Close' });
  }
}
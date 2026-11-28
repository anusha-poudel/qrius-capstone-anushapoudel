import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { newJob } from '../fixtures/data';
export class DashboardPage extends BasePage {
  readonly platformStatsHeading: Locator;
  readonly postJobButton: Locator;
  readonly jobTitle: Locator;
  readonly jobLocation: Locator;
  readonly jobCategory: Locator;
  readonly salaryMin: Locator;
  readonly salaryMax: Locator;
  readonly jobDescription: Locator;
  readonly jobRequirements: Locator;
  readonly submitJobButton: Locator;
  constructor(page: Page) {
    super(page);
    const form = page.getByRole('dialog');
    this.platformStatsHeading = page.getByRole('heading', { name: 'Platform Stats' });
    this.postJobButton = page.getByRole('button', { name: '+ Post a Job' });
    this.jobTitle = form.getByLabel('Job Title', { exact: true });
    this.jobLocation = form.getByLabel('Location', { exact: true });
    this.jobCategory = form.getByLabel('Category', { exact: true });
    this.salaryMin = form.getByLabel('Salary Min (NPR)', { exact: true });
    this.salaryMax = form.getByLabel('Salary Max (NPR)', { exact: true });
    this.jobDescription = form.getByLabel('Description', { exact: true });
    this.jobRequirements = form.getByLabel('Requirements', { exact: true });
    this.submitJobButton = form.getByRole('button', { name: 'Post Job', exact: true });
  }
  async goto() {
    await this.open();
    await this.dashboardLink.click();
  }
  welcomeHeading(name: string) {
    return this.page.getByRole('heading', { name: `Dashboard - ${name}` });
  }
  row(text: string) {
    return this.page.getByRole('row', { name: text });
  }
  jobPostingRow(title: string) {
    return this.row(title).filter({ has: this.page.getByRole('button', { name: 'Edit' }) });
  }
  applicationRow(title: string) {
    return this.row(title).filter({ has: this.page.getByRole('combobox') });
  }
  applicationStatus(title: string) {
    return this.applicationRow(title).locator('.status-badge');
  }
  async postJob(job: ReturnType<typeof newJob>) {
    await this.postJobButton.click();
    await this.jobTitle.fill(job.title);
    await this.jobLocation.fill(job.location);
    await this.jobCategory.fill(job.category);
    await this.salaryMin.fill(String(job.salary_min));
    await this.salaryMax.fill(String(job.salary_max));
    await this.jobDescription.fill(job.description);
    await this.jobRequirements.fill(job.requirements);
    await this.submitJobButton.click();
  }
  async deleteJob(title: string) {
    this.page.once('dialog', async function (dialog) {
      await dialog.accept();
    });
    await this.jobPostingRow(title).getByRole('button', { name: 'Delete' }).click();
  }
  async updateApplicationStatus(title: string, status: string) {
    await this.applicationRow(title).getByRole('combobox').selectOption(status);
  }
}
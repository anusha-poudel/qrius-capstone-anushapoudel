import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
const JOBS_RESPONSE = /\/api\/jobs\?/;
export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly locationFilter: Locator;
  readonly typeFilter: Locator;
  readonly sortFilter: Locator;
  readonly jobCards: Locator;
  readonly emptyMessage: Locator;
  readonly prevButton: Locator;
  readonly jobCardImages: Locator;
  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByPlaceholder('Search jobs, companies, skills...');
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    this.locationFilter = page.getByLabel('Filter by location');
    this.typeFilter = page.getByLabel('Type', { exact: true });
    this.sortFilter = page.getByLabel('Sort', { exact: true });
    this.jobCards = page.getByRole('button', { name: /^View .+ at / });
    this.emptyMessage = page.getByRole('heading', { name: 'No jobs found' });
    this.prevButton = page.getByRole('button', { name: 'Prev' });
    this.jobCardImages = page.locator('.job-card img');
  }
  async goto() {
    await Promise.all([this.page.waitForResponse(JOBS_RESPONSE), this.open()]);
  }
  async search(text: string) {
    await this.searchInput.fill(text);
    await Promise.all([this.page.waitForResponse(JOBS_RESPONSE), this.searchButton.click()]);
  }
  async selectLocation(location: string) {
    await Promise.all([this.page.waitForResponse(JOBS_RESPONSE), this.locationFilter.selectOption(location)]);
  }
  async selectType(jobType: string) {
    await Promise.all([this.page.waitForResponse(JOBS_RESPONSE), this.typeFilter.selectOption(jobType)]);
  }
  async selectSort(sort: string) {
    await Promise.all([this.page.waitForResponse(JOBS_RESPONSE), this.sortFilter.selectOption(sort)]);
  }
  pageButton(number: number) {
    return this.page.getByRole('button', { name: String(number), exact: true });
  }
  async goToPage(number: number) {
    await Promise.all([this.page.waitForResponse(JOBS_RESPONSE), this.pageButton(number).click()]);
  }
  jobCard(title: string) {
    return this.page.getByRole('button', { name: `View ${title} at` });
  }
  async openJob(title: string) {
    await this.jobCard(title).click();
  }
  async tabToFirstJobCard() {
    for (let i = 0; i < 25; i++) {
      await this.pressKey('Tab');
      const focused = await this.jobCards.first().evaluate(function (card) {
        return card === document.activeElement;
      });
      if (focused) return true;
    }
    return false;
  }
  async jobTitles() {
    return this.jobCards.locator('h3').allInnerTexts();
  }
  async hasHorizontalScroll() {
    return this.page.evaluate(function () {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
  }
}
import { test, expect } from '../fixtures/test';
test.describe('Job search, filters and details', () => {
  test('TC_UI_06 search shows matching jobs and an empty message when nothing matches', async ({ homePage }) => {
    await homePage.goto();
    await homePage.search('Senior SDET');
    await expect(homePage.jobCards).toHaveCount(1);
    await expect(homePage.jobCard('Senior SDET')).toBeVisible();
    await homePage.search('Underwater Basket Weaver');
    await expect(homePage.emptyMessage).toBeVisible();
  });
  test('TC_UI_07 location and job type filters work together', async ({ homePage }) => {
    await homePage.goto();
    await homePage.selectLocation('Lalitpur');
    await homePage.selectType('internship');
    await expect(homePage.jobCards).toHaveCount(1);
    await expect(homePage.jobCard('DevOps Intern')).toBeVisible();
  });
  // Sorted by salary so the order does not change between the two pages
  test('TC_UI_08 pagination shows different jobs on page 2', async ({ homePage }) => {
    await homePage.goto();
    await homePage.selectSort('salary_high');
    await expect(homePage.jobCards).toHaveCount(5);
    const page1 = await homePage.jobTitles();
    await homePage.goToPage(2);
    await expect(homePage.pageButton(2)).toHaveClass(/active/);
    const page2 = await homePage.jobTitles();
    expect(page2.length).toBeGreaterThan(0);
    for (const title of page2) expect(page1).not.toContain(title);
    await expect(homePage.prevButton).toBeEnabled();
  });
  // Kathmandu has fewer than 5 open jobs, so they all fit on page 1
  test('TC_UI_09 changing a filter while on page 2 still shows the matching jobs', async ({ homePage }) => {
    await homePage.goto();
    await homePage.goToPage(2);
    await homePage.selectLocation('Kathmandu');
    await expect(homePage.jobCards.first()).toBeVisible();
  });
  test('TC_UI_10 guest can read job details and is asked to log in to apply', async ({ homePage, jobModal }) => {
    await homePage.goto();
    await homePage.search('QA Automation Engineer');
    await homePage.openJob('QA Automation Engineer');
    await expect(jobModal.title).toHaveText('QA Automation Engineer');
    await expect(jobModal.dialog).toContainText('F1Soft International | Kathmandu');
    await expect(jobModal.salary).toContainText('NPR 60,000 - 90,000');
    await expect(jobModal.descriptionHeading).toBeVisible();
    await expect(jobModal.requirementsHeading).toBeVisible();
    await expect(jobModal.loginPrompt).toBeVisible();
    await expect(jobModal.applyButton).toHaveCount(0);
    await jobModal.closeButton.click();
    await expect(jobModal.dialog).toBeHidden();
  });
  test.describe('on a phone screen', () => {
    test.use({ viewport: { width: 375, height: 667 } });
    test('TC_UI_11 job list fits a phone screen without sideways scrolling', async ({ homePage }) => {
      await homePage.goto();
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.jobCards.first()).toBeVisible();
      expect(await homePage.hasHorizontalScroll()).toBe(false);
    });
  });
});
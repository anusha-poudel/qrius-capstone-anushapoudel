import { test, expect } from '../fixtures/test';
import { scan } from '../fixtures/axe';
test.describe('Accessibility', () => {
  test('TC_A11Y_01 home page has no WCAG A or AA violations', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(homePage.jobCards.first()).toBeVisible();
    expect(await scan(page)).toEqual([]);
  });
  test('TC_A11Y_02 login and register pages have no WCAG A or AA violations', async ({ page, loginPage, registerPage }) => {
    await loginPage.goto();
    await expect(loginPage.heading).toBeVisible();
    expect.soft(await scan(page)).toEqual([]);
    await registerPage.goto();
    await expect(registerPage.heading).toBeVisible();
    expect.soft(await scan(page)).toEqual([]);
  });
  test('TC_A11Y_03 job details window has no WCAG A or AA violations', async ({ page, homePage, jobModal }) => {
    await homePage.goto();
    await homePage.search('QA Automation Engineer');
    await homePage.openJob('QA Automation Engineer');
    await expect(jobModal.title).toBeVisible();
    expect(await scan(page, jobModal.selector)).toEqual([]);
  });
  test('TC_A11Y_04 every form field on the home, login and register pages has a label', async ({ homePage, loginPage, registerPage }) => {
    await homePage.goto();
    expect.soft(await homePage.unlabelledControls()).toEqual([]);
    await loginPage.goto();
    expect.soft(await loginPage.unlabelledControls()).toEqual([]);
    await registerPage.goto();
    expect.soft(await registerPage.unlabelledControls()).toEqual([]);
  });
  test('TC_A11Y_05 a job can be opened and closed with the keyboard only', async ({ homePage, jobModal }) => {
    await homePage.goto();
    await expect(homePage.jobCards.first()).toBeVisible();
    expect(await homePage.tabToFirstJobCard()).toBe(true);
    await homePage.pressKey('Enter');
    await expect(jobModal.dialog).toBeVisible();
    await homePage.pressKey('Escape');
    await expect(jobModal.dialog).toBeHidden();
  });
  test('TC_A11Y_06 job details headings do not skip a level', async ({ homePage, jobModal }) => {
    await homePage.goto();
    await homePage.search('QA Automation Engineer');
    await homePage.openJob('QA Automation Engineer');
    await expect(jobModal.title).toBeVisible();
    expect(await jobModal.skippedHeadingLevels()).toEqual([]);
  });
});
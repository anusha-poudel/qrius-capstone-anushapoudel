import { test, expect } from '../fixtures/test';
import { USERS } from '../fixtures/users';
import { createUser } from '../fixtures/api';
import { newJob, uniqueTitle } from '../fixtures/data';
test.describe('Role dashboards and workflows', () => {
  test('TC_UI_12 jobseeker applies for a job and sees it on the dashboard', async ({ signIn, homePage, jobModal, dashboardPage, makeJob }) => {
    const job = await makeJob({ title: uniqueTitle('Junior QA Engineer') });
    await signIn(USERS.jobseeker.email);
    await homePage.goto();
    await homePage.search(job.title);
    await homePage.openJob(job.title);
    await jobModal.coverLetter.fill('I have completed Playwright training and built a test suite for a payment app.');
    await jobModal.applyButton.click();
    await expect(homePage.toast).toContainText('Application submitted!');
    await homePage.dashboardLink.click();
    await expect(dashboardPage.row(job.title)).toContainText('pending');
  });
  test('TC_UI_13 employer posts a job from the dashboard and deletes it', async ({ signIn, dashboardPage }) => {
    const job = newJob({ title: uniqueTitle('QA Trainee') });
    await signIn(USERS.employer.email);
    await dashboardPage.goto();
    await dashboardPage.postJob(job);
    await expect(dashboardPage.toast).toContainText('Job posted');
    await expect(dashboardPage.jobPostingRow(job.title)).toBeVisible();
    await dashboardPage.deleteJob(job.title);
    await expect(dashboardPage.toast).toContainText('Job deleted');
    await expect(dashboardPage.jobPostingRow(job.title)).toHaveCount(0);
  });
  test('TC_UI_14 employer updates the status of an application', async ({ request, signIn, dashboardPage, makeJob, jobseeker }) => {
    const job = await makeJob({ title: uniqueTitle('Test Analyst') });
    await request.post('/api/applications', { headers: jobseeker, data: { job_id: job.id, cover_letter: 'I have 2 years of manual testing experience.' } });
    await signIn(USERS.employer.email);
    await dashboardPage.goto();
    await expect(dashboardPage.applicationStatus(job.title)).toHaveText('pending');
    await dashboardPage.updateApplicationStatus(job.title, 'shortlisted');
    await expect(dashboardPage.toast).toContainText('Application status updated');
    await expect(dashboardPage.applicationStatus(job.title)).toHaveText('shortlisted');
  });
  // The newest user is listed first, so the account created here is on page 1 of the users table
  test('TC_UI_15 admin dashboard shows platform stats and the users table', async ({ request, signIn, dashboardPage }) => {
    const user = await createUser(request);
    await signIn(USERS.admin.email);
    await dashboardPage.goto();
    await expect(dashboardPage.welcomeHeading(USERS.admin.name)).toBeVisible();
    await expect(dashboardPage.platformStatsHeading).toBeVisible();
    await expect(dashboardPage.row(user.email)).toContainText('Active');
    await expect(dashboardPage.row(user.email).getByRole('button', { name: 'Deactivate' })).toBeVisible();
  });
});
import { test as base, expect } from '@playwright/test';
import { Pool } from 'pg';
import { loginAs, createJob, createUser, getToken, authHeader } from './api';
import { USERS, PASSWORD } from './users';
import { newUser } from './data';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { HomePage } from '../pages/HomePage';
import { JobModal } from '../pages/JobModal';
import { DashboardPage } from '../pages/DashboardPage';
type AuthHeaders = { Authorization: string };
type Job = { id: number; title: string; company: string };
type TestUser = ReturnType<typeof newUser>;
type JobWithApplication = {
  employer: TestUser;
  jobseeker: TestUser;
  employerHeaders: AuthHeaders;
  job: Job;
  application: { id: number; job_id: number; applicant_id: number; status: string };
};
type Fixtures = {
  employer: AuthHeaders;
  employer2: AuthHeaders;
  jobseeker: AuthHeaders;
  makeJob: (overrides?: object) => Promise<Job>;
  db: Pool;
  makeUser: (role?: string) => Promise<TestUser>;
  jobWithApplication: JobWithApplication;
  signIn: (email: string) => Promise<void>;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  homePage: HomePage;
  jobModal: JobModal;
  dashboardPage: DashboardPage;
};
export const test = base.extend<Fixtures>({
  employer: async ({ request }, use) => { await use(await loginAs(request, USERS.employer.email)); },
  employer2: async ({ request }, use) => { await use(await loginAs(request, USERS.employer2.email)); },
  jobseeker: async ({ request }, use) => { await use(await loginAs(request, USERS.jobseeker.email)); },
  makeJob: async ({ request, employer }, use) => {
    const ids: number[] = [];
    await use(async (overrides = {}) => {
      const job = await createJob(request, employer, overrides);
      ids.push(job.id);
      return job;
    });
    for (const id of ids) await request.delete(`/api/jobs/${id}`, { headers: employer });
  },
  db: async ({}, use) => {
    const pool = new Pool({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
    await use(pool);
    await pool.end();
  },
  makeUser: async ({ request, db }, use) => {
    const emails: string[] = [];
    await use(async (role = 'jobseeker') => {
      const user = await createUser(request, role);
      emails.push(user.email);
      return user;
    });
    await db.query('DELETE FROM users WHERE email = ANY($1)', [emails]);
  },
  jobWithApplication: async ({ request, makeUser }, use) => {
    const employer = await makeUser('employer');
    const jobseeker = await makeUser('jobseeker');
    const employerHeaders = authHeader(await getToken(request, employer.email, employer.password));
    const jobseekerHeaders = authHeader(await getToken(request, jobseeker.email, jobseeker.password));
    const job = await createJob(request, employerHeaders);
    const res = await request.post('/api/applications', { headers: jobseekerHeaders, data: { job_id: job.id, cover_letter: 'I have completed Playwright training.' } });
    expect(res.status()).toBe(201);
    const application = (await res.json()).application;
    await use({ employer, jobseeker, employerHeaders, job, application });
  },
  // Logs in through the API and saves the session in the browser
  signIn: async ({ page, request }, use) => {
    await use(async (email: string) => {
      const res = await request.post('/api/auth/login', { data: { email, password: PASSWORD } });
      expect(res.status()).toBe(200);
      const { user, token } = await res.json();
      await page.addInitScript(function (session) {
        localStorage.setItem('dhm_session', JSON.stringify(session));
      }, { user, token });
    });
  },
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  registerPage: async ({ page }, use) => { await use(new RegisterPage(page)); },
  homePage: async ({ page }, use) => { await use(new HomePage(page)); },
  jobModal: async ({ page }, use) => { await use(new JobModal(page)); },
  dashboardPage: async ({ page }, use) => { await use(new DashboardPage(page)); }
});
export { expect };
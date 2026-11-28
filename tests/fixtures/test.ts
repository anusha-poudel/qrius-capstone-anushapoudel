import { test as base, expect } from '@playwright/test';
import { loginAs, createJob } from './api';
import { USERS, PASSWORD } from './users';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { HomePage } from '../pages/HomePage';
import { JobModal } from '../pages/JobModal';
import { DashboardPage } from '../pages/DashboardPage';
type AuthHeaders = { Authorization: string };
type Job = { id: number; title: string; company: string };
type Fixtures = {
  employer: AuthHeaders;
  jobseeker: AuthHeaders;
  makeJob: (overrides?: object) => Promise<Job>;
  signIn: (email: string) => Promise<void>;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  homePage: HomePage;
  jobModal: JobModal;
  dashboardPage: DashboardPage;
};
export const test = base.extend<Fixtures>({
  employer: async ({ request }, use) => { await use(await loginAs(request, USERS.employer.email)); },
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
import { test, expect } from '../fixtures/test';
import { USERS } from '../fixtures/users';
import { authHeader, getToken, loginAs } from '../fixtures/api';
import { signToken, nowInSeconds } from '../fixtures/tokens';
import { newJob, newUser, uniqueTitle } from '../fixtures/data';
test.describe('Security', () => {
  test('TC_SEC_01 expired token is rejected', async ({ request, employer }) => {
    const me = await (await request.get('/api/auth/me', { headers: employer })).json();
    const payload = { id: me.id, email: me.email, role: me.role };
    const valid = signToken({ ...payload, exp: nowInSeconds() + 3600 });
    expect((await request.get('/api/auth/me', { headers: authHeader(valid) })).status()).toBe(200);
    const expired = signToken({ ...payload, exp: nowInSeconds() - 3600 });
    const res = await request.get('/api/auth/me', { headers: authHeader(expired) });
    expect(res.status()).toBe(403);
    expect((await res.json()).error).toBe('Invalid or expired token');
  });
  test('TC_SEC_02 token with a changed role is rejected', async ({ request, jobseeker }) => {
    const [header, payload, signature] = jobseeker.Authorization.split(' ')[1].split('.');
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString());
    const changed = Buffer.from(JSON.stringify({ ...decoded, role: 'admin' })).toString('base64url');
    const res = await request.get('/api/users', { headers: authHeader(`${header}.${changed}.${signature}`) });
    expect(res.status()).toBe(403);
    expect((await res.json()).error).toBe('Invalid or expired token');
  });
  test('TC_SEC_03 jobseeker cannot post a job', async ({ request, db, jobseeker }) => {
    const title = uniqueTitle('Software Test Engineer');
    const res = await request.post('/api/jobs', { headers: jobseeker, data: newJob({ title }) });
    const { rows } = await db.query('SELECT id FROM jobs WHERE title = $1', [title]);
    await db.query('DELETE FROM jobs WHERE title = $1', [title]);
    expect(res.status()).toBe(403);
    expect((await res.json()).error).toBe('Insufficient permissions');
    expect(rows).toHaveLength(0);
  });
  test('TC_SEC_04 only an admin can list users', async ({ request, employer, jobseeker }) => {
    for (const headers of [employer, jobseeker]) {
      const res = await request.get('/api/users', { headers });
      expect(res.status()).toBe(403);
      const body = await res.json();
      expect(body.error).toBe('Insufficient permissions');
      expect(body.users).toBeUndefined();
    }
  });
  test('TC_SEC_05 employer cannot edit another employer\'s job', async ({ request, employer2, makeJob }) => {
    const job = await makeJob();
    const res = await request.put(`/api/jobs/${job.id}`, { headers: employer2, data: { title: 'Hacked Title' } });
    expect(res.status()).toBe(403);
    expect((await res.json()).error).toBe('You can only edit your own jobs');
    expect((await (await request.get(`/api/jobs/${job.id}`)).json()).title).toBe(job.title);
  });
    test('TC_SEC_06 employer cannot post a job in another employer\'s name', async ({ request, db, employer, employer2 }) => {
    const me = await (await request.get('/api/auth/me', { headers: employer })).json();
    const victim = await (await request.get('/api/auth/me', { headers: employer2 })).json();
    const title = uniqueTitle('Software Test Engineer');
    const res = await request.post('/api/jobs', { headers: employer, data: newJob({ title, employer_id: victim.id }) });
    const { rows } = await db.query('SELECT employer_id FROM jobs WHERE title = $1', [title]);
    await db.query('DELETE FROM jobs WHERE title = $1', [title]);
    expect([201, 403]).toContain(res.status());
    expect(rows.map((row) => row.employer_id)).toEqual(res.status() === 201 ? [me.id] : []);
  });
  test('TC_SEC_07 weak password is rejected at registration', async ({ request, db }) => {
    const user = { ...newUser(), password: '123456' };
    const res = await request.post('/api/auth/register', { data: user });
    const { rows } = await db.query('SELECT id FROM users WHERE email = $1', [user.email]);
    await db.query('DELETE FROM users WHERE email = $1', [user.email]);
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toBeTruthy();
    expect(rows).toHaveLength(0);
  });
  test('TC_SEC_08 SQL injection text does not bypass login or return extra data', async ({ request }) => {
    const payload = "' OR '1'='1";
    const login = await request.post('/api/auth/login', { data: { email: `${payload}' --`, password: payload } });
    expect(login.status()).toBe(401);
    expect((await login.json()).token).toBeUndefined();
    const search = await request.get('/api/jobs', { params: { search: payload } });
    expect((await search.json()).jobs).toHaveLength(0);
    const unsafe = await request.get('/api/jobs/search/unsafe', { params: { q: payload } });
    expect(await unsafe.json()).toHaveLength(0);
  });
  test('TC_SEC_09 HTML in a job title is shown as text, not run', async ({ homePage, makeJob }) => {
    const title = uniqueTitle('QA Intern <img src=x onerror=window.xssFired=true>');
    await makeJob({ title });
    await homePage.goto();
    await homePage.search(title);
    await expect(homePage.jobCards).toHaveCount(1);
    await expect(homePage.jobCardImages).toHaveCount(0);
    await expect(homePage.jobCards.locator('h3')).toContainText('<img src=x onerror=window.xssFired=true>');
  });
  test('TC_SEC_10 token of a deactivated user stops working', async ({ request, makeUser }) => {
    const user = await makeUser();
    const token = await getToken(request, user.email, user.password);
    const admin = await loginAs(request, USERS.admin.email);
    const { id } = await (await request.get('/api/auth/me', { headers: authHeader(token) })).json();
    const off = await request.put(`/api/users/${id}/status`, { headers: admin, data: { is_active: false } });
    expect(off.status()).toBe(200);
    const login = await request.post('/api/auth/login', { data: { email: user.email, password: user.password } });
    expect(login.status()).toBe(403);
    const res = await request.get('/api/auth/me', { headers: authHeader(token) });
    expect(res.status()).toBe(403);
  });
});
import { test, expect } from '../fixtures/test';
test.describe('Database', () => {
  test('TC_DB_01 registered user is saved with the entered details', async ({ db, makeUser }) => {
    const user = await makeUser('jobseeker');
    const { rows } = await db.query('SELECT full_name, email, role, phone, is_active FROM users WHERE email = $1', [user.email]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ full_name: user.full_name, email: user.email, role: 'jobseeker', phone: user.phone, is_active: true });
  });
  test('TC_DB_02 password is stored as a bcrypt hash, not plain text', async ({ db, makeUser }) => {
    const user = await makeUser();
    const { rows } = await db.query('SELECT password FROM users WHERE email = $1', [user.email]);
    expect(rows[0].password).not.toBe(user.password);
    expect(rows[0].password).toMatch(/^\$2[aby]\$/);
    expect(rows[0].password).toHaveLength(60);
  });
  test('TC_DB_03 duplicate email is rejected by the unique constraint', async ({ db, makeUser }) => {
    const user = await makeUser();
    const duplicate = db.query('INSERT INTO users (full_name, email, password, role) VALUES ($1, $2, $3, $4)', ['Sabina Rai', user.email, user.password, 'jobseeker']);
    await expect(duplicate).rejects.toMatchObject({ code: '23505' });
  });
  test('TC_DB_04 job is saved as open and linked to the employer who posted it', async ({ db, jobWithApplication }) => {
    const { employer, job } = jobWithApplication;
    const { rows: [owner] } = await db.query('SELECT id FROM users WHERE email = $1', [employer.email]);
    const { rows } = await db.query('SELECT title, status, employer_id FROM jobs WHERE id = $1', [job.id]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ title: job.title, status: 'open', employer_id: owner.id });
  });
  test('TC_DB_05 application is saved as pending for the right job and applicant', async ({ db, jobWithApplication }) => {
    const { jobseeker, job, application } = jobWithApplication;
    const { rows: [applicant] } = await db.query('SELECT id FROM users WHERE email = $1', [jobseeker.email]);
    const { rows } = await db.query('SELECT job_id, applicant_id, status FROM applications WHERE id = $1', [application.id]);
    expect(rows[0]).toMatchObject({ job_id: job.id, applicant_id: applicant.id, status: 'pending' });
  });
  test('TC_DB_06 applying twice to the same job is rejected by the unique constraint', async ({ db, jobWithApplication }) => {
    const { job, application } = jobWithApplication;
    const duplicate = db.query('INSERT INTO applications (job_id, applicant_id) VALUES ($1, $2)', [job.id, application.applicant_id]);
    await expect(duplicate).rejects.toMatchObject({ code: '23505' });
  });
  test('TC_DB_07 deleting a job also deletes its applications', async ({ request, db, jobWithApplication }) => {
    const { employerHeaders, job } = jobWithApplication;
    const res = await request.delete(`/api/jobs/${job.id}`, { headers: employerHeaders });
    expect(res.status()).toBe(200);
    expect((await db.query('SELECT id FROM jobs WHERE id = $1', [job.id])).rows).toHaveLength(0);
    expect((await db.query('SELECT id FROM applications WHERE job_id = $1', [job.id])).rows).toHaveLength(0);
  });
  test('TC_DB_08 deleting an employer deletes their jobs and applications but not the applicant', async ({ db, jobWithApplication }) => {
    const { employer, jobseeker, job } = jobWithApplication;
    await db.query('DELETE FROM users WHERE email = $1', [employer.email]);
    expect((await db.query('SELECT id FROM jobs WHERE id = $1', [job.id])).rows).toHaveLength(0);
    expect((await db.query('SELECT id FROM applications WHERE job_id = $1', [job.id])).rows).toHaveLength(0);
    expect((await db.query('SELECT id FROM users WHERE email = $1', [jobseeker.email])).rows).toHaveLength(1);
  });
});
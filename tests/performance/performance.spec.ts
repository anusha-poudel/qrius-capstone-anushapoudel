import { test, expect } from '@playwright/test';
import { spawnSync } from 'child_process';
import path from 'path';
// Each test runs one k6 script. k6 exits with 0 only when every threshold in the script passed
function runK6(script: string) {
  const result = spawnSync('k6', ['run', '--quiet', '--no-color', path.join(__dirname, script)], {
    encoding: 'utf-8',
    env: { ...process.env, BASE_URL: process.env.BASE_URL || 'http://localhost:3000' }
  });
  return { exitCode: result.status, output: `${result.stdout}\n${result.stderr}${result.error ? `\n${result.error.message}` : ''}` };
}
test.describe('Performance', () => {
  test.describe.configure({ timeout: 120000 });
  test('TC_PERF_01 job list and homepage stats stay fast under load', async ({}, testInfo) => {
    const { exitCode, output } = runK6('jobs-and-stats.k6.ts');
    await testInfo.attach('k6 summary', { body: output, contentType: 'text/plain' });
    expect(exitCode, output).toBe(0);
  });
  test('TC_PERF_02 login and dashboard stay fast under load', async ({}, testInfo) => {
    const { exitCode, output } = runK6('auth-and-dashboard.k6.ts');
    await testInfo.attach('k6 summary', { body: output, contentType: 'text/plain' });
    expect(exitCode, output).toBe(0);
  });
  test('TC_PERF_03 job list survives a sudden spike to 50 users', async ({}, testInfo) => {
    const { exitCode, output } = runK6('spike.k6.ts');
    await testInfo.attach('k6 summary', { body: output, contentType: 'text/plain' });
    expect(exitCode, output).toBe(0);
  });
});
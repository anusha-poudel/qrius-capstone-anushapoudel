import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();
export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results/artifacts',
  workers: 1,
  reporter: [['html', { outputFolder: 'test-results/html-report', open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
    projects: [
    { name: 'api', testMatch: /(api|db)\/.*\.spec\.ts/ },
    { name: 'chromium', testMatch: /ui\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testMatch: /ui\/.*\.spec\.ts/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testMatch: /ui\/.*\.spec\.ts/, use: { ...devices['Desktop Safari'] } },
    { name: 'api', testMatch: /(api|db|security)\/.*\.spec\.ts/ },
    { name: 'chromium', testMatch: /(ui|accessibility)\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } }
  ]
});
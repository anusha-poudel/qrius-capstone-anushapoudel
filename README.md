# Dai Hire Me: QA Automation Capstone

Automated tests for **Dai Hire Me**, a job board for Nepal (Node.js, Express, PostgreSQL), written with Playwright and TypeScript. The suite covers six areas: UI, API, database, security, accessibility and performance.

Prepared by Anusha Poudel for the Qrius QA Automation bootcamp.

## What is tested

| Area | Tests | Folder | How it runs |
|---|---|---|---|
| UI | 15 | `tests/ui` | Chromium, Firefox and WebKit |
| API | 15 | `tests/api` | `api` project (no browser) |
| Database | 8 | `tests/db` | `api` project |
| Security | 10 | `tests/security` | `api` project |
| Accessibility | 6 | `tests/accessibility` | Chromium only |
| Performance | 3 | `tests/performance` | `api` project, runs k6 |
| **Total** | **57** | | |

**Some tests fail on purpose.** The app contains intentional bugs, and 11 tests fail because they find them: `TC_UI_09`, `TC_SEC_06`, `TC_SEC_07`, `TC_SEC_09`, `TC_SEC_10` and `TC_A11Y_01` to `TC_A11Y_06`. The other 46 pass. See `docs/Release_Note.docx` for the 11 bugs with their severity.

## What you need

- Node.js 18 or newer
- PostgreSQL
- The Dai Hire Me app (given with the assignment)
- [k6](https://k6.io) for the performance tests

## Setup

**1. Start the app** (in the `dai-hire-me` folder, PowerShell):

```powershell
npm install
createdb -U postgres dai_hire_me
$env:DATABASE_URL = "postgresql://postgres:YOUR_PASSWORD@localhost:5432/dai_hire_me"
npm run db:setup
npm start
```

Check that http://localhost:3000/api/health shows `healthy`. `npm run db:setup` resets the data to the seed state.

**2. Set up this repository:**

```powershell
npm install
npx playwright install
copy .env.example .env
```

Open `.env` and fill in `DB_PASSWORD` (the database tests read the database directly). `JWT_SECRET` is optional and only needed if the app runs with its own secret; the token tests in `tests/security` use it.

## Running the tests

Keep the app and PostgreSQL running. The tests share one database, so they run one at a time.

| Command | What it runs |
|---|---|
| `npx playwright test` | Everything |
| `npx playwright test tests/ui` | UI tests in all three browsers |
| `npx playwright test --project=api` | API, database, security and performance tests |
| `npx playwright test tests/accessibility --project=chromium` | Accessibility tests |
| `npx playwright test tests/performance --project=api` | The three k6 tests (about 80 seconds) |
| `npx playwright test -g "TC_SEC_06"` | One test by its ID |
| `npx tsc --noEmit` | Type check (strict mode) |

Open the latest report with:

```powershell
npx playwright show-report test-results/html-report
```

The performance tests need `k6` available in the terminal (`k6 version`). Don't run anything else while they run, because other traffic changes the timings. You can also run a script directly, for example `k6 run tests/performance/spike.k6.ts`.

## Project layout

```
playwright.config.ts      Playwright settings and projects
tsconfig.json             Strict TypeScript
.env.example              Template for .env (the real .env is not committed)
docs/
  Test_Case_Document.xlsx All test cases, the bugs and the performance baseline
  Release_Note.docx       Summary of what was tested and found
  BUG-*.png, k6-*.txt     Bug evidence and k6 baseline output
test-results/
  html-report/            Latest HTML report
tests/
  ui/ api/ db/ security/ accessibility/ performance/
  pages/                  Page objects (one class per screen)
  fixtures/               Test data, login helpers, database and axe helpers
```

## How the tests are built

- **Page Object Model:** every locator and screen action lives in `tests/pages`. Spec files only call methods and make assertions.
- **Fixtures:** `tests/fixtures/test.ts` provides logged-in API users, page objects, a database connection, and helpers that create users and jobs and delete them again, even when a test fails.
- **Fast login:** UI tests log in through the API and store the session in the browser, so only the login tests use the login screen.
- **Locators:** roles and labels first (`getByRole`, `getByLabel`). The app has no `data-testid` attributes.
- **Test data:** realistic names, locations and jobs, with unique emails and titles so tests never clash.

## Test accounts

These are seeded by the app, all with the password `Test@123`.

| Role | Email |
|---|---|
| Admin | `admin@daihireme.com` |
| Employer | `sita@techcorp.com`, `ramesh@leapfrog.com` |
| Jobseeker | `ram@gmail.com` |

## Notes

- Two UI tests (`TC_UI_03`, `TC_UI_15`) leave test user accounts behind. Run `npm run db:setup` in the app folder to reset the data.
- Performance numbers were measured on one local machine with the seed data, so results elsewhere will differ.
- Documents and evidence are in `docs/`. Start with `docs/Release_Note.docx`.

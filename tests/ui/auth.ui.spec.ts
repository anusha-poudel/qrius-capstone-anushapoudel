import { test, expect } from '../fixtures/test';
import { USERS, PASSWORD } from '../fixtures/users';
import { newUser } from '../fixtures/data';
test.describe('Login, register and logout', () => {
  test('TC_UI_01 login with valid credentials opens the dashboard', async ({ loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.jobseeker.email, PASSWORD);
    await expect(loginPage.toast).toContainText(`Welcome, ${USERS.jobseeker.name}!`);
    await expect(dashboardPage.welcomeHeading(USERS.jobseeker.name)).toBeVisible();
    await expect(loginPage.userLabel).toHaveText(`${USERS.jobseeker.name} (jobseeker)`);
  });
  test('TC_UI_02 login with a wrong password shows an error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.jobseeker.email, 'Wrong@999');
    await expect(loginPage.toast).toContainText('Invalid email or password');
    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.logoutButton).toHaveCount(0);
  });
  test('TC_UI_03 new jobseeker can register and lands on the dashboard', async ({ registerPage, dashboardPage }) => {
    const user = newUser('jobseeker');
    await registerPage.goto();
    await registerPage.register(user);
    await expect(registerPage.toast).toContainText('Account created!');
    await expect(dashboardPage.welcomeHeading(user.full_name)).toBeVisible();
    await expect(registerPage.userLabel).toHaveText(`${user.full_name} (jobseeker)`);
  });
  // The browser blocks the submit, so the form must report itself as invalid
  test('TC_UI_04 register form is blocked when required fields are empty', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.submitButton.click();
    expect(await registerPage.isFormValid()).toBe(false);
    await expect(registerPage.heading).toBeVisible();
    await expect(registerPage.logoutButton).toHaveCount(0);
  });
  test('TC_UI_05 logout returns to the guest view', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.jobseeker.email, PASSWORD);
    await loginPage.logoutButton.click();
    await expect(loginPage.toast).toContainText('Logged out');
    await expect(loginPage.loginLink).toBeVisible();
    await expect(loginPage.signUpLink).toBeVisible();
    await expect(loginPage.userLabel).toHaveCount(0);
  });
});
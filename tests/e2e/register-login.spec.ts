import { test } from '../../src/e2e/fixtures.js';
import { makeUser } from '../../src/data/user.js';

// Critical authentication flow (signup → login → logout → delete)
test.describe('Authentication', () => {

  test('user can register, log out, log back in, and delete account', async ({
    home,
    auth,
  }) => {
    const user = makeUser();

    await test.step('register user', async () => {
      await auth.register(user);
      await home.assertLoggedInAs(user.name);
    });

    await test.step('logout', async () => {
      await home.logout();
      await home.assertLoggedOut();
    });

    await test.step('login with same credentials', async () => {
      await auth.goto();
      await auth.login(user.email, user.password);
      await home.assertLoggedInAs(user.name);
    });

    await test.step('delete account', async () => {
      await home.deleteAccount();
      await home.assertLoggedOut();
    });
  });

  test('login fails with invalid credentials', async ({ auth }) => {
    await auth.goto();
    await auth.login('no-such-user@example-test.com', 'wrongpassword');
    await auth.assertLoginError();
  });

});
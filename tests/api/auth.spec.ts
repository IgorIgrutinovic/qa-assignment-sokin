import { test, expect } from '../../src/api/fixtures.js';
import { makeUser, TestUser } from '../../src/data/user.js';

test.describe('Verify Login API', () => {
  let user: TestUser;

  // Creates a real user via API for login tests. 
  // Ensures the account is fresh and tests are repeatable.
  test.beforeAll(async ({ request }) => {
    const { ApiClient } = await import('../../src/api/apiClient.js');
    const api = new ApiClient(request);
    user = makeUser();
    const created = await api.createAccount(user);
    expect(created.responseCode, 'precondition: account created').toBe(201);
  });

  // Cleans up test data by removing the created user.
  test.afterAll(async ({ request }) => {
    const { ApiClient } = await import('../../src/api/apiClient.js');
    const api = new ApiClient(request);
    await api.deleteAccount(user.email, user.password);
  });

  // Verifies successful login with valid credentials.
  test('valid credentials → 200 "User exists!"', async ({ api }) => {
    const res = await api.verifyLogin(user.email, user.password);

    expect(res.responseCode).toBe(200);
    expect(res.message).toMatch(/user exists/i);
  });

  // Ensures login fails for non-existent user.
  test('unknown user → 404 "User not found!"', async ({ api }) => {
    const res = await api.verifyLogin('definitely-not-registered@example-test.com', 'whatever');

    expect(res.responseCode).toBe(404);
    expect(res.message).toMatch(/user not found/i);
  });

  // Ensures wrong password does not allow login and avoids user enumeration.
  test('correct email but wrong password → 404 (no account enumeration)', async ({ api }) => {
    const res = await api.verifyLogin(user.email, 'wrong-password');

    // Negative-security expectation: a wrong password should NOT be treated as
    // a valid login, and should not reveal that the email exists.
    expect(res.responseCode).toBe(404);
    expect(res.message).toMatch(/user not found/i);
  });

  // Validates API response when required parameter is missing.
  test('missing email parameter → 400', async ({ api }) => {
    const res = await api.verifyLoginMissingEmail(user.password);

    expect(res.responseCode).toBe(400);
    expect(res.message).toMatch(/email or password parameter is missing/i);
  });

  // Ensures unsupported HTTP method returns 405.
  test('DELETE method is not allowed → 405', async ({ api }) => {
    const res = await api.deleteVerifyLogin();

    expect(res.responseCode).toBe(405);
    expect(res.message).toMatch(/not supported/i);
  });
});

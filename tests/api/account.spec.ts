import { test, expect } from '../../src/api/fixtures.js';
import { makeUser, TestUser } from '../../src/data/user.js';

test.describe.serial('Account lifecycle API', () => {
  const user: TestUser = makeUser();

  // Creates a new user and verifies account creation response. 
  test('POST /createAccount creates the user (201)', async ({ api }) => {
    const res = await api.createAccount(user);

    expect(res.responseCode).toBe(201);
    expect(res.message).toMatch(/user created/i);
  });

  // Fetches the created user by email and validates stored data.
  test('GET /getUserDetailByEmail returns the created user (200)', async ({ api }) => {
    const res = await api.getUserByEmail<{ user: Record<string, string> }>(user.email);

    expect(res.responseCode).toBe(200);
    expect(res.body.user).toBeTruthy();
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.first_name).toBe(user.firstname);
  });

  // Updates user profile and confirms changes are persisted.
  test('PUT /updateAccount updates mutable fields (200)', async ({ api }) => {
    const updated = { ...user, firstname: 'Updated', city: 'Boston' };
    const res = await api.updateAccount(updated);

    expect(res.responseCode).toBe(200);
    expect(res.message).toMatch(/user updated/i);

    // Verify the change actually persisted (don't trust the message alone).
    const after = await api.getUserByEmail<{ user: Record<string, string> }>(user.email);
    expect(after.body.user.first_name).toBe('Updated');
  });

  // Deletes the user and verifies account is no longer accessible.
  test('DELETE /deleteAccount removes the user (200)', async ({ api }) => {
    const res = await api.deleteAccount(user.email, user.password);

    expect(res.responseCode).toBe(200);
    expect(res.message).toMatch(/account deleted/i);

    // After deletion the credentials should no longer verify.
    const verify = await api.verifyLogin(user.email, user.password);
    expect(verify.responseCode).toBe(404);
  });
});

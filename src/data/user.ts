import { UserPayload } from '../api/apiClient.js';
import { randomUUID } from 'node:crypto';

/** A fully-populated test user, with the UI-form fields the E2E flows also need. */
export interface TestUser extends Required<Omit<UserPayload, 'address2'>> {
  address2: string;
}

let counter = 0;

/**
 * Builds a unique, valid test user. Email uniqueness is critical because the
 * site rejects duplicate registrations, and tests must be independent + re-runnable.
 */
export function makeUser(overrides: Partial<TestUser> = {}): TestUser {
  counter += 1;
  const unique = `${Date.now()}_${process.pid}_${counter}_${randomUUID().slice(0, 8)}`;
  return {
    name: `Test User ${unique}`,
    email: `qa_${unique}@example-test.com`,
    password: 'P@ssw0rd!23',
    title: 'Mr',
    birth_date: '6',
    birth_month: '10',
    birth_year: '1992',
    firstname: 'Test',
    lastname: 'User',
    company: 'QA Testing Inc.',
    address1: '221B Test Street',
    address2: 'Floor 2',
    country: 'United States',
    zipcode: '10001',
    state: 'New York',
    city: 'New York',
    mobile_number: '5551234567',
    ...overrides,
  };
}
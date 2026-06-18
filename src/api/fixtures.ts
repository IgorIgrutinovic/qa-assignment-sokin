import { test as base } from '@playwright/test';
import { ApiClient } from './apiClient.js';

/** Exposes a ready-to-use, typed ApiClient to every API test as `api`. */
export const test = base.extend<{ api: ApiClient }>({
  api: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
});

export { expect } from '@playwright/test';

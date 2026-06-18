# Automation Exercise — Playwright + TypeScript Test Suite

Automated tests for [automationexercise.com](https://automationexercise.com/) covering
**API automation** and **end-to-end (E2E) user flows**, written with Playwright + TypeScript.

## Quick start

```bash
npm install
npx playwright install chromium

# run everything
npm test

# run a single layer
npx playwright test --project=api
npx playwright test --project=e2e
npx playwright test --project=iframe   # local reverse-proxy demo (see below)

# watch / debug
npm run test:headed
npm run test:ui
npm run report                          # open the HTML report
```

## Continuous Integration

CI runs on every push / PR to `main`, and can be launched manually from the GitHub
**Actions → tests → Run workflow** button. The pipeline is intentionally "boxed" into a
single canonical command sequence — the same one you'd run on a fresh machine:

```bash
npm ci
npx playwright install --with-deps chromium
npx playwright test
```

See [.github/workflows/tests.yml](./.github/workflows/tests.yml). The workflow has two jobs:

| Job | Runs | Gating? |
|-----|------|---------|
| `gate` | `--project=api --project=e2e` | **Yes** — must be green to merge |
| `iframe-demo` | `--project=iframe` (local proxy auto-started) | No — demo only |

The Playwright HTML report is uploaded as a build artifact on every run.

## Project layout

```
src/
  api/
    apiClient.ts      # typed client; centralizes the API's "HTTP 200 + body.responseCode" quirk
    fixtures.ts       # injects `api` (ApiClient) into API tests
  data/
    user.ts           # unique, valid test-user factory (independent, re-runnable data)
  pages/              # Page Object Models for the E2E flows
    HomePage.ts  AuthPage.ts  ProductsPage.ts  CartPage.ts  CheckoutPage.ts
  e2e/
    fixtures.ts       # injects page objects + blocks ad/analytics hosts for stability
tests/
  api/                # API specs (products, brands, search, auth, account lifecycle)
  e2e/                # 3 high-value journeys (auth, search→cart, checkout)
  iframe/             # the earlier reverse-proxy iframe harness demo
server.js             # local reverse proxy that strips X-Frame-Options (iframe demo only)
playwright.config.ts  # 3 projects: api / e2e / iframe
docs/
  TEST_STRATEGY.md    # strategy for the tests/suite
```

## Test layers

| Project | What it covers | Browser |
|---------|----------------|---------|
| `api`   | 14 documented endpoints — positive + negative, plus a full create→read→update→delete account lifecycle | none (HTTP) |
| `e2e`   | Register/login/delete, search→add-to-cart, full checkout & payment | Chromium |
| `iframe`| Demo: embeds the site via a local reverse proxy that strips `X-Frame-Options` | Chromium |

See **[docs/TEST_STRATEGY.md](./docs/TEST_STRATEGY.md)** for the full test strategy (approach,
risk-based prioritization, design principles, CI, metrics, roadmap), and
See **[docs/EXPLORATORY_REPORT.md](./docs/EXPLORATORY_REPORT.md)** for exploratory testing findings,
observations, risks, and documented quality issues discovered during manual testing sessions.

## Notable, deliberate decisions

- **API quirk handling** — the API always returns HTTP `200`; the real status is in
  `body.responseCode`. `ApiClient` parses this once so tests assert on intent.
- **Tests own their data** — users are created with unique emails and deleted in teardown,
  so the suite is independent, parallel-safe, and re-runnable.
- **Ad/analytics blocking** — the site injects Google ad interstitial that cause flakiness;
  E2E blocks those hosts at the network layer. We test the app, not its ad stack.
- **API-assisted E2E setup** — the checkout test creates its account via API (registration
  already has a dedicated UI test) to stay fast and focused on the purchase path.

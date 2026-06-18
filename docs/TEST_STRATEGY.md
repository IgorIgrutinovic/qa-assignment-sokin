# Test Strategy — Automation Exercise Suite

| | |
|---|---|
| **Application under test** | https://automationexercise.com |
| **Scope of this document** | The automated test suite under [`/tests`](../tests) (projects: `api`, `e2e`, `iframe`) |
| **Frameworks** | Playwright Test + TypeScript (Node) |
| **Owner** | QA / SDET |
| **Status** | Living document — revised as the product and suite evolve |

> This is a strategy, not a test plan. It states **how we decide what to test, at which
> level, and to what standard** — the principles a reviewer can apply to judge any future
> test added to this repository. Concrete cases live in code; the rationale lives here.

---

## 1. Objectives & quality goals

The suite exists to answer one question on every change: *"Is the application still safe to
release?"* — fast, deterministically, and with actionable signal. Concretely we optimise for:

1. **Confidence on critical paths** — authentication and purchase must always work.
2. **Fast feedback** — the bulk of coverage runs in seconds via the API layer.
3. **Determinism** — a red result means a real defect, not environmental noise.
4. **Maintainability** — a UI change costs one edit in one place, not a suite-wide sweep.
5. **Intent over volume** — every test encodes a meaningful expectation; we do not pad counts.

A test that is slow, flaky, or asserts nothing meaningful is treated as a *liability* and is
either fixed or deleted. Coverage that does not change a release decision is not coverage.

---

## 2. Test approach

### 2.1 Risk-based, pyramid-shaped

We allocate effort by **business risk × likelihood of failure**, then push each check to the
**lowest (cheapest, most stable) level** that can still detect the failure.

```
        ▲  fewer, slower, higher-value
        │        ┌───────────────┐
   E2E  │        │  3 journeys    │   auth · cart · checkout (browser)
        │     ┌──┴───────────────┴──┐
   API  │     │   14 endpoints       │  contract · validation · lifecycle
        │  ┌──┴──────────────────────┴──┐
 (unit) │  │  owned by the application    │  (out of our scope — see §4)
        ▼  └──────────────────────────────┘
           more, faster, lower-level
```

- **API layer = breadth.** Data shape, validation rules, search relevance, account CRUD —
  anything verifiable over HTTP is tested here because it is 10–50× faster and far more
  stable than a browser.
- **E2E layer = the assembled journey.** Reserved for behaviour that *only* emerges in a real
  browser: rendering, navigation, session, and the end-to-end checkout that stitches many
  subsystems together.

This is a deliberate inversion of the common "automate everything through the UI" anti-pattern,
which produces slow, brittle suites that teams eventually ignore.

### 2.2 Shift-left & specification-driven

Tests assert against the **documented API contract** (`/api_list`) and observable user-facing
behaviour — not against implementation details. When the spec and the implementation disagree,
the test encodes the *correct intended* behaviour and the discrepancy is raised as a defect
(see §9, the HTTP-200-for-errors finding).

---

## 3. In scope

| Area | Level | Notes |
|---|---|---|
| Products & Brands retrieval | API | Contract + content sanity |
| Product search | API | Positive terms, empty result, missing param |
| Login verification | API | Valid, unknown user, wrong password, missing field, wrong method |
| Account lifecycle (CRUD) | API | Create → read → update → delete, side-effects verified |
| Registration / login / logout / delete | E2E | The auth journey + invalid-login negative |
| Search → add to cart → cart contents | E2E | Single and multi-item |
| Checkout → payment → order confirmation | E2E | The revenue path |

## 4. Out of scope (and why)

Explicit exclusions are a feature of a good strategy, not a gap:

| Excluded | Reason |
|---|---|
| **Unit / component tests** | Belong to the application codebase, which we don't own here. |
| Static/marketing pages, footer, carousels | Low risk, low value, high visual churn. |
| Exhaustive product/category permutations via UI | Cheaper and more stable at the API level; UI adds no new risk signal. |
| Real payment-gateway processing | Third-party / mocked on this site; we assert the confirmation outcome only. |
| Cross-browser & mobile matrices, visual regression, a11y, load/perf, security scanning | Valuable but **not critical-path for this exercise**; tracked as roadmap (§13). |
| Email/OTP, CAPTCHA, ad/analytics behaviour | External dependencies, non-deterministic; deliberately neutralised (§8). |

---

## 5. Risk assessment & prioritisation

Severity × likelihood drives what gets automated first and what gets the most defensive depth.

| Feature | Business impact | Failure likelihood | Priority | Coverage |
|---|---|---|---|---|
| Authentication | **Critical** (gates everything) | Medium | **P0** | API + E2E, positive & negative |
| Checkout / payment | **Critical** (revenue) | Medium | **P0** | E2E full journey |
| Add to cart / search | High | Medium | **P1** | API + E2E |
| Account management (update/delete) | Medium | Low | **P2** | API lifecycle |
| Product/brand catalog | Medium | Low | **P2** | API contract |
| Method/parameter validation | Low (per case) but cheap | Low | **P3** | API negatives |

**Principle:** P0 flows get redundant coverage across layers and explicit negative paths;
low-priority areas get a single, cheap representative check.

---

## 6. Coverage & traceability

The suite maps directly onto the documented capabilities. Each spec file is a cohesive unit of
behaviour, which keeps traceability obvious without a separate matrix tool.

| Capability | Spec | Positive | Negative |
|---|---|---|---|
| Products | `tests/api/products.spec.ts` | list + shape | POST → 405 |
| Brands | `tests/api/brands.spec.ts` | list + known brand | PUT → 405 |
| Search | `tests/api/search.spec.ts` | 3 terms + relevance | missing param → 400, empty result |
| Login | `tests/api/auth.spec.ts` | valid → 200 | unknown/ wrong-pw → 404, missing → 400, DELETE → 405 |
| Account CRUD | `tests/api/account.spec.ts` | create/read/update/delete | post-delete login fails |
| Auth journey | `tests/e2e/register-login.spec.ts` | register→logout→login→delete | invalid login |
| Cart | `tests/e2e/search-add-to-cart.spec.ts` | 1 & 2 items | — |
| Checkout | `tests/e2e/checkout.spec.ts` | order confirmed | — |

---

## 7. Test design principles

These are the rules any contributor must follow; they are what makes the suite "senior-grade".

### 7.1 Assert on behaviour, not incidentals
We validate **outcomes and side-effects**, not success messages alone. After `updateAccount`
we re-read the user; after `deleteAccount` we confirm the credentials no longer authenticate.
Contract checks validate **types and shape** (`id: number`, price format), not just `200 OK`.

### 7.2 Locator strategy (E2E)
Priority order: **user-facing & resilient first**.
1. `getByRole` / `getByText` (mirrors the user and assistive tech)
2. `data-qa` attributes (the site provides them — purpose-built for automation)
3. Stable `id`/class **only** when role/name is ambiguous or state-dependent
   (e.g. `a.check_out`, whose href/role changes with login state).
XPath and positional/structural CSS are avoided — they are the first thing a redesign breaks.

### 7.3 Page Object Model + fixtures
Page structure lives in `src/pages`; intent lives in the specs. Custom fixtures
(`src/e2e/fixtures.ts`, `src/api/fixtures.ts`) inject ready-built objects and apply
cross-cutting concerns once, so specs stay short and declarative. A selector change is a
one-line fix in one file.

### 7.4 Web-first, no hard waits
All synchronisation uses Playwright's auto-retrying assertions (`expect(locator).toBeVisible()`).
`waitForTimeout`/`sleep` are banned — they are either flaky or slow, never both-right.

### 7.5 Readable journeys
E2E flows use `test.step(...)` so the HTML report reads like a user story and failures point at
the exact step.

---

## 8. Test data & environment strategy

- **Tests own their data.** `makeUser()` generates a **unique** email per run; accounts are
  created in setup and **deleted in teardown**. No reliance on pre-seeded data, no residue.
- **Independence & parallel-safety.** No shared mutable state and no inter-test ordering, so
  tests run fully parallel. The one exception — the account *lifecycle* — is intentionally
  `describe.serial` because it models a single story; it is isolated to its own user.
- **Determinism over the environment.** Ad, analytics and consent hosts (Google ad
  interstitials are a known flakiness source on this site) are **blocked at the network
  layer** in the E2E fixture. We test the application, not its ad stack.
- **Environment.** Production-equivalent public site; `baseURL` is centralised in
  `playwright.config.ts` per project, so re-pointing to staging is a one-line change.

> **Limitation (documented honestly):** the target is a shared public site. Data created by
> tests is visible to that environment and the site could change without notice. In a real
> programme we'd run against a controlled, seedable environment with API-based data setup.

---

## 9. Defect management

Automation is not just regression protection — it surfaces real issues. Worked example from
this suite:

> **Finding:** every API endpoint returns **HTTP `200`**, even for errors, with the true
> status in `body.responseCode` and `Content-Type: text/html`. A naive
> `expect(res.status()).toBe(405)` would pass when it should fail.
>
> **Response:** the client parses the body so assertions target intent (`responseCode`),
> **and** this is logged as a product defect — HTTP status should reflect the outcome.

Process: a failing test is triaged as *product defect* vs *test defect* vs *environment*
before any change is made. Test defects are fixed at the root (selector/sync), never papered
over with a longer timeout or a retry.

---

## 10. Execution & CI strategy

| Concern | Decision |
|---|---|
| Local run | `npm test`, or per layer `--project=api|e2e|iframe` |
| Parallelism | `fullyParallel` on; worker count auto / capped on CI |
| Retries | `0` locally (flakiness must be visible), `2` on CI (absorb infra blips) |
| Diagnostics | `trace: on-first-retry`, screenshot + video on failure |
| Reporting | `list` + `html` report (artifact) |
| Pipeline | `npm ci` → `npx playwright install --with-deps` → `npx playwright test` |
| Sharding | API and E2E are independent projects; E2E can be sharded across CI runners |
| Gating | API + E2E on every PR; iframe demo project excluded from the release gate |

**Entry criteria:** target reachable, deps installed, browsers provisioned.
**Exit criteria:** all P0/P1 specs green; no unexplained flake; report published.

---

## 11. Stability & flakiness policy

Flakiness is treated as a defect with the same severity as a functional bug, because it
erodes trust in the entire suite.

- Network-block non-deterministic third parties (ads/analytics/consent).
- Web-first assertions only; zero fixed sleeps.
- Resilient locators (§7.2).
- Quarantine, don't ignore: a genuinely flaky test is fixed or removed — never left to "mostly
  pass". `forbidOnly` on CI prevents accidental `test.only`.

---

## 12. Metrics that matter

We track signal, not vanity:

- **Pass rate & flake rate** (reruns needed) — trust indicators.
- **Suite duration** per layer — guards the fast-feedback goal.
- **Escaped defects** (bugs found in prod that a test *should* have caught) — the true
  effectiveness measure; each one becomes a new test.
- **Mean time to diagnose** a failure — proxy for report/trace quality.

Raw test count is explicitly **not** a target.

---

## 13. Roadmap (prioritised)

1. **Contact-us + file upload** flow (next highest-value E2E gap).
2. **`storageState` auth reuse** — log in once, reuse session, drop repeated UI logins.
3. **Schema validation** of API responses (e.g. Zod) for stronger contract enforcement.
4. **Cross-browser & mobile** projects (WebKit, Firefox, device viewports).
5. **Accessibility** smoke checks (`@axe-core/playwright`) on key pages.
6. **Visual regression** on the home/product/checkout pages.
7. **Performance budget** smoke (navigation timings) on critical pages.

---

## 14. Assumptions, dependencies & limitations

- **Assumption:** `data-qa` attributes and the documented `/api_list` contract remain stable.
- **Dependency:** a reachable public site and network egress in CI.
- **Limitation:** shared production-like environment (see §8); no control over test data
  seeding or site availability. Mitigated by self-owned, self-cleaning data and retries.
- **Out of our control:** third-party ad/payment behaviour — deliberately neutralised or
  asserted only at the boundary.

---

### Appendix — guiding principles in one line each

- Test the **intent**, not the status code.
- Push every check to the **cheapest level** that can catch the failure.
- **Own your data**; leave the environment as you found it.
- A **flaky** test is a **broken** test.
- Prefer **fewer, sharper** tests over many shallow ones.
- Document what you **don't** test, and why.

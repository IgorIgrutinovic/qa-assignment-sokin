# Exploratory Testing Report — Automation Exercise

**Application under test:** https://automationexercise.com  
**Tester:** Igor Igrutinovic (Playwright + TypeScript)  
**Date:** 18th June 2026  
**Scope:** Core user journeys (Auth, Products, Cart, Checkout, API)

---

## 1. Testing Charter

The goal of this exploratory session was to evaluate the stability and correctness of the main user flows on Automation Exercise, focusing on:

- Authentication lifecycle (register, login, logout, delete account)
- Product discovery and search
- Cart functionality
- Checkout flow
- API behavior consistency
- UI stability under real browser interaction

The focus was on **risk-based exploration of critical business paths**, not exhaustive coverage.

---

## 2. Approach

Testing was performed using:

- Manual exploratory interaction in Chrome browser
- Automated Playwright E2E execution
- API-level validation of core endpoints
- Negative testing (invalid credentials, missing params, wrong methods)
- Cross-browser execution (Chromium, Firefox, WebKit)
- Observation of UI behavior under real interaction timing and ad interference

---

## 3. Severity Model

Issues are classified using the following severity scale:

| Severity | Meaning |
|----------|--------|
| **P0 - Critical** | Blocks core user journey or system unusable |
| **P1 - High** | Major functional issue affecting key flows |
| **P2 - Medium** | Functional issue with workaround |
| **P3 - Low** | Minor issue or inconsistency |

---

## 4. Key Observations & Findings

### 4.1 Full-screen ad overlay interrupts user flow (P1 - High)

**Description:**
During product interaction (especially after adding items to cart), a full-screen ad overlay appears.

**Behavior:**
- Appears unpredictably after cart interactions
- Blocks UI until manually closed
- Interferes with automation stability

**Impact:**
- Breaks continuous shopping flow
- Causes potential user frustration
- Requires extra handling in automation (click outside / retry logic)

---

### 4.2 API returns HTTP 200 for error states (P1 - High)

**Description:**
API endpoints return HTTP `200 OK` even when operations fail.

**Example behavior:**
- Invalid login still returns HTTP 200
- Actual status is encoded in response body (`responseCode`)

**Impact:**
- Violates standard REST conventions
- Misleading for integrations
- Requires custom client logic for correct interpretation

---

### 4.3 Product navigation occasionally unstable under fast interactions (P2 - Medium)

**Description:**
Product detail navigation is functional but not always stable under rapid automation execution.

**Behavior:**
- URL does not always reflect expected state immediately
- Page content loads correctly but timing is inconsistent

**Impact:**
- Requires resilient assertions instead of strict URL checks
- Can lead to flaky automation if not handled properly

---

### 4.4 Cart state is stable but dependent on UI modals (P2 - Medium)

**Description:**
Cart functionality works correctly but requires handling of intermediate modals.

**Behavior:**
- “Continue Shopping” modal appears after adding items
- Must be explicitly closed or handled

**Impact:**
- Slight friction in user flow
- Requires additional automation steps

---

## 5. Bug Summary

| ID | Title | Severity | Description |
|----|------|----------|-------------|
| BUG-001 | Ad overlay blocks product/cart flow | P1 | Full-screen ad interrupts core funnel |
| BUG-002 | API uses HTTP 200 for failures | P1 | Non-standard API contract design |
| BUG-003 | Product navigation timing inconsistency | P2 | UI state not always immediately stable |
| BUG-004 | Cart flow requires modal handling | P2 | Additional UI step required for smooth flow |

---

## 6. Risk Summary

| Area | Risk Level | Notes |
|------|-----------|------|
| Authentication | Low | Stable across all tests |
| Checkout flow | Medium | Works end-to-end but UI interruptions exist |
| Cart experience | Medium | Modal handling required |
| API contract | High | Non-standard response model |
| UI stability | Medium | Ads + timing effects |

---

## 7. Conclusion

The application is functionally complete and suitable for end-to-end testing and QA automation practice.

However, there are structural concerns in two key areas:

- **API design inconsistency (HTTP status misuse)**
- **UI interference from ad overlays in critical user flows**

These issues do not prevent functionality but reduce predictability and test stability.

Overall assessment: **Stable functional demo system with moderate production readiness concerns**

---

## 8. Recommendations

- Align API behavior with standard HTTP status codes
- Introduce control or suppression of ad overlays in critical flows
- Improve UI timing consistency for navigation-heavy interactions
- Maintain API-assisted setup for E2E flows (good architectural decision already in place)

---
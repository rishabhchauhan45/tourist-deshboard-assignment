# AORBO TREKS — Vendor Management Admin Panel

A production-oriented Vendor Management Admin Dashboard for **Aorbo Treks**, built with **React 18, Vite, Tailwind CSS, React Router v6, Framer Motion, Recharts, Lucide React, Vitest, and Playwright + Axe**.

---

## 1. Installation & Run Instructions

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build

# Run unit tests (Vitest)
npm run test:run

# Run end-to-end & accessibility tests (Playwright + Axe)
npx playwright install chromium
npm run test:e2e
```

---

## 2. Feature Completion Checklist

### Completed Features
- **Layout & Theme**: Collapsible Himalayan Light Blue (`#E1F0FA`) sidebar, Daylight Sky (`#F0F7FC`) main canvas, crisp white cards (`#FFFFFF`) with `#DCEAF4` borders, Primary Blue (`#328BCB`) & Dark Blue (`#17466B`) actions, `Plus Jakarta Sans` + `Inter` + `JetBrains Mono` typography, authentic Indian Himalayan photography & VP9 WebM video catalog (`src/data/media.js` + `public/media/`), Daylight Blue / Alpine Night theme switcher, global search suggestions, notification center with mark-as-read, vendor quick-preview drawer, booking detail drawer, and toast notifications.
- **Part A — Vendor Management Dashboard**:
  - 5 clickable summary cards (`All Vendors`, `Active Vendors`, `Waiting Approval`, `Suspended / Banned`, `Payout Problems`) with active selection highlight.
  - 400ms debounced search across Business Name, VIN, phone, email, and city.
  - Status, trek availability (`has_treks`), and sort order (`newest`, `oldest`, `most_bookings`, `most_sales`, `name_asc`) filters.
  - `Show Test Accounts` switch (disabled by default).
  - 20 records/page pagination with Previous/Next controls and full URL query parameter persistence (`?search=&status=&has_treks=&sort=&show_test=&page=`).
  - Non-blocking chunked CSV export across all filtered pages (up to 5,000 records) with formula-injection protection.
- **Part B — Vendor Profile & 6 Lazy-Loaded Tabs**:
  - Deep link support via `?id=` and Back navigation preserving exact list query parameters.
  - Header warnings for payout pauses, active suspensions, banned status, and **Suspension ended** banner with Reactivate option.
  - Admin actions (`Suspend` with required reason + end date, `Ban` with required reason, `Reactivate`) using accessible Escape-closable modals, duplicate-submit locking, and status badge updates only on API success.
  - Six independently loaded tabs (`Overview` with Recharts, `Business` with masked KYC/bank details, `Treks`, `Bookings` with 10/page pagination & Upcoming/Past/Cancelled filters, `Money`, and `History`).
- **Part C — Production-Grade Behavior, IST Money & RBAC**:
  - Stale response prevention via `AbortController` + monotonic request IDs (`useLatestRequest`).
  - Strict `Asia/Kolkata` Monday–Sunday weekly grouping independent of browser timezone.
  - Exact integer-paisa string parsing & Indian Rupee (`₹1,23,456`) formatting; negative recovery lines rendered in red (`#E05252`); failed payouts displayed with failure reasons.
  - Deep links such as `/vendors?id=101&tab=money&week=2026-10-26` and `/?id=101&tab=money&week=2026-10-26`.
  - Role-Based Access Control (`ADMIN`, `FINANCE`, `SUPPORT`) with 403 `NoAccessState` handling.
  - Responsive layout tested down to `360px` width.
- **Testing**: Vitest unit tests (IST week grouping, UTC midnight boundary, paisa math, INR formatting, masking, history diffs, 403 RBAC) and Playwright E2E + Axe accessibility checks.

### Partially Completed / Simulated Notes
- **Backend & Mock Data**: Powered by an in-memory simulated API (`src/services/api.js`, `src/services/vendorService.js`) with 200–1500ms random latency and ~10% simulated failure rate.
- **Part D Starter Snippet Note**: Because no external starter snippet file was attached alongside the assessment PDF, core records for vendors `101`, `103`, and `902` (including `902` UTC midnight boundary `2026-10-25T19:00:00Z`, failed payout, negative recovery line, and masked JSON history entry) + 27 fictional vendors were modeled directly from the PDF specification.
- **Secondary Sidebar Pages**: `Overview`, `Bookings`, `Finance`, `Reports`, `Support`, and `Settings` are all functional and wired to the mock API and RBAC context.

---

## 3. Designed Fake API Responses

All endpoints follow `{ success: true, data: ... }` or `{ success: false, message: "...", statusCode }`:

- **`GET /api/admin/vendors/:id/overview`**
  ```json
  {
    "success": true,
    "data": {
      "upcomingDepartures": 19,
      "totalBookings": 486,
      "totalSalesPaisa": 348925000,
      "cancellationRate": 2.4,
      "avgRating": 4.8,
      "openTickets": 1,
      "lastActiveAt": "2026-12-14T11:40:00Z",
      "monthlyPerformance": [{ "month": "Dec", "bookings": 114, "sales": 797250 }]
    }
  }
  ```
- **`GET /api/admin/vendors/:id/business`** (PII pre-masked at API boundary)
  ```json
  {
    "success": true,
    "data": {
      "businessName": "Sahyadri Ridge Trekkers",
      "kycStatus": "RE_VERIFICATION_REQUIRED",
      "panMasked": "••••••024M",
      "aadhaarMasked": "XXXX XXXX 9021",
      "bankDetails": {
        "accountHolder": "Sahyadri Ridge Trekkers LLP",
        "bankName": "ICICI Bank",
        "accountNumberMasked": "••••••••••9027",
        "ifsc": "ICIC0000039"
      }
    }
  }
  ```
- **`GET /api/admin/vendors/:id/treks`**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "TRK-101-1",
        "name": "Hampta Pass & Chandratal Traverse",
        "location": "Manali → Lahaul, Himachal Pradesh",
        "pricePaisa": 1249900,
        "approvalStatus": "APPROVED",
        "departureCount": 18,
        "available": true
      }
    ]
  }
  ```
- **`GET /api/admin/vendors/:id/bookings?show=upcoming&page=1`**
  ```json
  {
    "success": true,
    "data": {
      "items": [{ "id": "BK-101-U001", "customerName": "Priya Nair", "amountPaisa": 1275000, "status": "CONFIRMED" }],
      "counts": { "upcoming": 14, "past": 13, "cancelled": 5 },
      "page": 1,
      "limit": 10,
      "totalPages": 2
    }
  }
  ```
- **`GET /api/admin/vendors/:id/history`**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "HIST-902-03",
        "actorName": "Ananya Rao (Finance Ops)",
        "actorRole": "FINANCE",
        "action": "Payout Hold & Bank Re-verification Triggered",
        "changedAt": "2026-10-30T09:00:00Z",
        "before": { "payout_paused": false, "bank_account": "00390501841102" },
        "after": { "payout_paused": true, "bank_account": "00390501849027" }
      }
    ]
  }
  ```

---

## 4. Part E — `MoneyWeeks` Bug Review & Fixes

Below is the audit of the standard `MoneyWeeks` failure modes specified in Part E of the assessment PDF, how each manifests on Part D records, and how our implementation (`src/utils/date.js`, `src/utils/currency.js`, `src/utils/moneyGrouping.js`, `src/components/profile/MoneyTab.jsx`) resolves them:

1. **Request Lifecycle / Stale Responses & Missing Cleanup**
   - *What goes wrong*: Switching rapidly between vendors (`101` → `902`) or tabs without an `AbortController` or request-sequence guard allows a slower earlier response to overwrite newer data on screen.
   - *Part D Example*: Navigating from Vendor `101` (slow 1400ms response) to Vendor `902` (fast 250ms response) displays `101`'s healthy payouts under `902`'s header.
   - *Fix*: `useLatestRequest` / `tabReqRef` tracks a monotonic `requestId` and aborts superseded requests on unmount or dependency change.

2. **Missing `useEffect` Dependencies**
   - *What goes wrong*: Fetching inside `useEffect(() => { loadMoney(); }, [])` omits `vendorId`, `role`, or `week`, causing stale closures when deep-linking or switching roles.
   - *Part D Example*: Switching role from `ADMIN` to `SUPPORT` on Vendor `902` continues displaying restricted financial rows instead of triggering a 403 check.
   - *Fix*: Include `vendorId` and `role` in effect dependencies and track `loadedKey = "${tabKey}-${role}"`.

3. **Empty / Nullish Data Handling**
   - *What goes wrong*: Calling `.reduce()` or `Object.entries()` directly on `undefined` / `null` money arrays crashes the tab for newly onboarded partners.
   - *Part D Example*: Vendors in `waiting` status (`107`, `110`, `117`) with 0 bookings/payouts.
   - *Fix*: Guard with `Array.isArray(records)` and render an accessible `EmptyState`.

4. **Date / Timezone Logic Using Local Browser Timezone**
   - *What goes wrong*: Using `new Date(ts).getDay()` or `getDate()` relies on the machine's local timezone (e.g., UTC or PST in CI/cloud runners) instead of `Asia/Kolkata` (+05:30).
   - *Part D Example*: Vendor `902` record `PAY-902-01` has `tripDate: "2026-10-25T19:00:00Z"`. In UTC this is **Sunday, 25 Oct 2026**, whereas in IST it is **Monday, 26 Oct 2026 00:30 AM**.
   - *Fix*: `getISTParts()` extracts calendar components using `Intl.DateTimeFormat(..., { timeZone: 'Asia/Kolkata' })`.

5. **Monday–Sunday Week Boundary Off-by-One (`getDay() === 0` Bug)**
   - *What goes wrong*: JavaScript `getDay()` returns `0` for Sunday; subtracting `day - 1` yields `-1` (shifting Sunday into the *next* week or wrong date).
   - *Part D Example*: `PAY-101-03` (`2026-11-01T17:45:00Z` → Sunday 11:15 PM IST) must stay inside Monday week `2026-10-26`, not spill into `2026-11-02`.
   - *Fix*: `const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;` in `getISTWeekStartKey()`.

6. **Numeric Strings Concatenated or Float-Rounded**
   - *What goes wrong*: Using `+` on API string amounts (`"18450.50" + "24600.00"`) concatenates strings (`"18450.5024600.00"`), or `parseFloat(val) * 100` suffers IEEE-754 drift (`19.99 * 100 = 1998.9999999999998`).
   - *Part D Example*: Vendor `902` lines `"18450.50"`, `"15498.41"`, and `"-4250.75"`.
   - *Fix*: `parseToPaisa()` parses whole and fractional digits using integer string slicing and half-up rounding, keeping all arithmetic in integer paisa.

7. **Aggregation & Negative Recovery Sign Errors**
   - *What goes wrong*: Filtering out negative numbers or using `Math.abs()` hides customer refund recoveries and inflates net payout totals.
   - *Part D Example*: Vendor `902` line `PAY-902-03` (`netAmount: "-4250.75"`, `entryType: "recovery"`).
   - *Fix*: Sum signed `netPaisa` directly (`15498.41 + 20664.00 - 4250.75 = 31911.66`), highlight negative rows in red (`#E05252`), and render `-₹4,250.75`.

8. **Unsafe Rendering & Unmasked PII**
   - *What goes wrong*: Injecting vendor-supplied failure/history text via `dangerouslySetInnerHTML` risks XSS, and dumping raw `before`/`after` JSON exposes PAN, Aadhaar, and bank account numbers.
   - *Part D Example*: Vendor `902` history entry `HIST-902-03` containing `bank_account` and `aadhaar_number`.
   - *Fix*: Render all text via React JSX auto-escaping and pass history diffs through `formatHistoryDiff()` + `maskSensitiveValue()`.

9. **React List Keys Using Array Index**
   - *What goes wrong*: Using `key={index}` on expandable week accordions or sorted trip rows causes wrong accordion expand/collapse states when data updates or sorts.
   - *Part D Example*: Deep-linking `?week=2026-10-26` or re-sorting trips inside a week.
   - *Fix*: Key weeks by `week.weekStartKey` and rows by `item.id`.

---

## 5. Implementation Decisions, AI Tools & Hours

- **Architectural Decisions**:
  - Kept all monetary math in integer paisa (`src/utils/currency.js`) and all calendar boundaries in `Asia/Kolkata` (`src/utils/date.js`).
  - Pre-masked sensitive identity/bank fields at the API boundary (`src/services/vendorService.js`) and redacted logs (`redactForLogging`) so raw PII never enters UI state.
  - Preserved list search/filter query parameters across profile visits via router state + `sessionStorage` fallback so `Back to Vendors` returns to the exact filtered page.
- **AI Tools Used**: Gemini coding assistant for scaffolding, motion design implementation, unit/E2E test authoring, and documentation.
- **Development Hours**: ~4.5 hours.

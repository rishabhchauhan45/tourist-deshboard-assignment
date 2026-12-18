# AORBO TREKS — Vendor Management Admin Panel

A **frontend-only** Vendor Management Admin Platform for **Aorbo Treks** (an Indian Himalayan trekking and adventure travel marketplace), built with **React 18, Vite, JavaScript (ES6+), Tailwind CSS, React Router DOM v6, Framer Motion, Lucide React, Recharts, Vitest, and Playwright + Axe**.

> **Frontend-Only Architecture**: There is no backend server or external database. All vendor records, bookings, treks, financial settlements, role simulation, notifications, and audit histories operate purely in the browser using local JavaScript mock datasets (`src/data/`), async simulation (`src/services/`), and `localStorage` / `sessionStorage` persistence.

---

## 1. Installation & Run Instructions

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build production bundle
npm run build

# 4. Preview production build locally
npm run preview

# 5. Run unit tests (Vitest)
npm run test:run

# 6. Run end-to-end & WCAG 2 AA accessibility tests (Playwright + Axe)
npx playwright install chromium
npm run test:e2e
```

---

## 2. Tech Stack & Design System

### Core Stack
- **React 18** & **Vite 5** (code-split routes + manual vendor/motion/chart chunks)
- **Tailwind CSS** (custom Light Blue & White Himalayan Daylight palette + Alpine Night dark mode)
- **React Router DOM v6** (URL-synchronized filters, `?id=` profile routing, and deep links)
- **Framer Motion** (route transitions, staggered tables, counters, sparklines, drawers, modals, tabs, and toasts with `prefers-reduced-motion` support)
- **Recharts** (Revenue, Booking Activity, Vendor Growth, and Partner Status Mix charts)
- **Lucide React** (crisp consistent iconography)
- **Vitest + Testing Library** & **Playwright + @axe-core/playwright**

### Color Tokens (`tailwind.config.js`)
| Token | Hex | Usage |
|---|---|---|
| Main Background | `#F0F7FC` | Application daylight canvas |
| Sidebar | `#E1F0FA` | Collapsible navigation rail |
| Primary Blue | `#328BCB` / `#1E6FA8` | Primary actions, active tabs, highlights |
| Dark Blue | `#17466B` | Headings, hero scrim, badges |
| Light Blue / Soft Surface | `#D9EEFC` / `#EAF5FC` | Hover states, table headers, pills |
| White | `#FFFFFF` | Content cards, tables, modals, drawers |
| Primary / Secondary Text | `#263746` / `#52657A` | High-contrast body and muted metadata |
| Border | `#DCEAF4` | Subtle 1px card & table dividers |
| Status (Success / Warning / Danger) | `#249B76` / `#E6A23C` / `#E45C62` | Semantic status pills & financial alerts |

---

## 3. Project Structure

```text
public/
  favicon.svg
  media/
    himalayas-hero.webm        # Local VP9 WebM Himalayan hero footage
    hero-ladakh.jpg            # 1920px Ladakh landscape fallback/poster
    treks/*.jpg                # 12 Indian destination & trek photographs
src/
  components/
    charts/                    # Recharts Revenue, Booking, Growth, Status charts
    common/                    # WelcomeBanner (cinematic hero) & LoginScreen
    layout/                    # AppLayout, collapsible Sidebar, TopNavbar
    profile/                   # Overview, Business, Treks, Bookings, Money, History tabs + Drawers/Modals
    ui/                        # AnimatedCounter, Sparkline, StatusBadge, Drawer, Modal, Tooltip, States, Skeleton
    vendors/                   # SummaryCards, VendorFilters, VendorTable, VendorQuickPreviewDrawer
  context/                     # AuthContext, ThemeContext, ToastContext, NotificationContext
  data/                        # vendors.js, money.js, bookings.js, treksAndHistory.js, media.js
  hooks/                       # useDebounce.js, useLatestRequest.js
  pages/                       # Dashboard.jsx, Vendors.jsx, VendorProfile.jsx, Bookings.jsx, Finance.jsx, Reports.jsx, Support.jsx, Settings.jsx, NotFound.jsx
  services/                    # api.js (latency/failure simulation), vendorService.js (mock CRUD + localStorage)
  tests/                       # moneyAndDate.test.js, securityAndPermissions.test.js
  utils/                       # currency.js, date.js, masking.js, historyFormatter.js, permissions.js, csvExport.js, moneyGrouping.js
e2e/
  vendor-management.spec.js    # End-to-end flows + Axe WCAG 2 AA checks
```

---

## 4. Feature Completion Checklist

### Completed Features
- **Marketplace Overview Dashboard (`/overview`)**:
  - Live IST clock (`Asia/Kolkata`), reporting date-range selector (`7d`, `30d`, `90d`, `6m`), animated count-up KPIs (`Total Vendors`, `Active Vendors`, `Pending Verification`, `Suspended Vendors`, `Total Bookings`, `Gross Revenue`, `Platform Commission`, `Pending Payouts`, `Failed Payouts`).
  - Interactive Recharts (`RevenueChart`, `BookingActivityChart`, `VendorGrowthChart`, `VendorStatusPieChart`).
  - Top Revenue Trekking Partners leaderboard, Featured Himalayan Destination Corridors gallery, Recent Bookings, and Recent Admin Activities.
- **Part A — Vendor Management Dashboard (`/vendors`)**:
  - 5 clickable summary cards (`All Vendors`, `Active Vendors`, `Waiting Approval`, `Suspended / Banned`, `Payout Problems`) with animated counters and mini-sparklines.
  - 400ms debounced search across Business Name, VIN, phone, email, and city.
  - Status, trek availability (`has_treks`), and sort order (`newest`, `oldest`, `most_bookings`, `most_sales`, `name_asc`) filters.
  - `Show Test Accounts` toggle (disabled by default).
  - 20 vendors per page pagination with Previous/Next controls and full URL query persistence (`?search=&status=&has_treks=&sort=&show_test=&page=`).
  - Non-blocking chunked CSV export across all filtered pages up to 5,000 records with CSV formula-injection neutralization.
  - Slide-over **Vendor Quick Preview Drawer** (`Eye` action) for instant partner inspection.
- **Part B — Vendor Profile (`/vendors?id=`) & Six Lazy-Loaded Tabs**:
  - Deep links (`?id=101&tab=money&week=2026-10-26` and `/?id=...`) plus `Back to Vendors` navigation restoring exact previous list filters and page.
  - Profile header with destination cover image, logo, owner name, city/state, VIN, status badge, joined date, payout pause alerts, and **Suspension ended** banner with `Reactivate` action when suspension date has elapsed (e.g., Vendor `103`).
  - Admin actions (`Suspend` with required reason + end date, `Ban` with required reason, `Reactivate`) with Escape-closable confirmation modals, duplicate-submit locking, toast feedback, and status updates applied only after API success.
  - Six independently loaded tabs (`Overview`, `Business`, `Treks`, `Bookings`, `Money`, `History`), each with isolated loading skeletons, empty states, error/retry states, and `AbortController` + request-ID stale-response protection.
  - Clickable booking rows opening the **Booking Detail Drawer**.
- **Part C — Financial Accuracy, IST Grouping & Frontend RBAC**:
  - Monday–Sunday weekly grouping strictly in `Asia/Kolkata` regardless of browser timezone.
  - Integer-paisa parsing (`parseToPaisa`) and Indian Rupee formatting (`₹1,23,456` / `-₹4,250.75`); negative recoveries highlighted in red; failed payouts displayed with reasons.
  - PII masking (`maskPAN`, `maskAadhaar`, `maskBankAccount`, `redactForLogging`) across Business tab, History diffs, and logging helpers.
  - Frontend Role-Based Access Control (`ADMIN`, `FINANCE`, `SUPPORT`): `SUPPORT` cannot see Money tab or change status; `FINANCE` can view Money but cannot change status; `ADMIN` has full UI access. Deep links to restricted views trigger 403 `NoAccessState`.
- **Persistence & Secondary Modules**:
  - Vendor status updates, audit history entries, notification read states, support ticket resolutions, active role, and theme preference persist across browser reloads in `localStorage`.
  - Settings page (`/settings`) provides a live Role Switcher, Theme toggle, API failure-rate slider, and **Reset Local Demo State** button.
  - Global navbar search with live partner suggestions, unread notification counter with **Mark all read**, and functional `Bookings`, `Finance`, `Reports`, and `Support` pages.
- **Responsiveness & Accessibility**:
  - Verified across `1920px`, `1440px`, `1366px`, `1024px`, `768px`, `390px`, and `360px` viewports with collapsible sidebar / mobile drawer, keyboard-accessible tables, Escape-closable modals/drawers, and zero serious/critical WCAG 2 AA Axe violations.

### Partially Completed / Simulation Notes
- **Backend & Persistence Scope**: Simulated purely in browser memory + `localStorage` (`src/services/api.js`, `src/services/vendorService.js`) with 200–1500ms random latency and ~10% simulated transient failures. Frontend role switching is a demo/UX boundary, not server-side authentication.
- **Part D Starter Snippet Assumption**: Since no external starter snippet file was attached alongside the assessment PDF, core records for vendors `101`, `103`, and `902` (including `902`'s UTC midnight boundary `2026-10-25T19:00:00Z`, failed payout, negative recovery `-4250.75`, and masked JSON history entry) alongside 27 realistic Indian vendors were modeled faithfully from the PDF requirements.

---

## 5. Designed Fake API Responses (`src/services/vendorService.js`)

All async mock service calls (`getVendors`, `getVendorById`, `getVendorOverview`, `getVendorBusiness`, `getVendorTreks`, `getVendorBookings`, `getVendorMoney`, `getVendorHistory`, `updateVendorStatus`) return `{ success: true, data }` or `{ success: false, message, statusCode }`:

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
- **`GET /api/admin/vendors/:id/business`** *(PII pre-masked at service boundary)*
  ```json
  {
    "success": true,
    "data": {
      "businessName": "Sahyadri Ridge Trekkers",
      "contactPerson": "Saurabh Joshi",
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
        "name": "Hampta Pass Trek",
        "location": "Manali → Lahaul, Himachal Pradesh",
        "image": "/media/treks/hampta-pass.jpg",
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
      "items": [
        {
          "id": "AT-101-U001",
          "customerName": "Priya Verma",
          "trekName": "Bhrigu Lake Trek",
          "amountPaisa": 1275000,
          "bookingDate": "2026-12-16T09:00:00Z",
          "status": "CONFIRMED"
        }
      ],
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
        "actorName": "Ananya Singh (Finance Ops)",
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

## 6. Part E — `MoneyWeeks` Bug Review & Fixes

Audit of the `MoneyWeeks` defect classes specified in Part E of the assessment PDF, with impact, Part D demonstration record, and fix implemented in `src/utils/date.js`, `src/utils/currency.js`, `src/utils/moneyGrouping.js`, and `src/components/profile/MoneyTab.jsx`:

1. **Request Lifecycle / Stale Responses & Missing Cleanup**
   - *Impact*: Rapidly switching vendors (`101` → `902`) or tabs without aborting/sequencing lets a slow response overwrite newer UI state.
   - *Part D Example*: Slow response for Vendor `101` (1400ms) arriving after fast response for Vendor `902` (250ms).
   - *Recommended Fix*: Cancel superseded requests with `AbortController` and ignore responses whose `requestId` does not match the latest ref (`useLatestRequest`).
2. **Missing `useEffect` Dependencies**
   - *Impact*: Omitting `vendorId`, `role`, or `week` in `useEffect` leaves stale closures on role switches or deep links.
   - *Part D Example*: Switching from `ADMIN` to `SUPPORT` on Vendor `902` Money tab would keep displaying financial rows instead of enforcing 403.
   - *Recommended Fix*: Include `vendorId` and `role` in effect dependencies and track `loadedKey = "${tabKey}-${role}"`.
3. **Empty / Nullish Data Handling**
   - *Impact*: Calling `.reduce()` or `.map()` on `null`/`undefined` crashes the Money tab for newly onboarded vendors.
   - *Part D Example*: `waiting` vendors (`107`, `110`, `117`, `122`, `128`) with zero money records.
   - *Recommended Fix*: Guard with `Array.isArray(records)` and render `EmptyState`.
4. **Local Browser Timezone Instead of `Asia/Kolkata`**
   - *Impact*: `new Date(ts).getDay()` / `getDate()` uses the host computer's timezone (e.g., UTC or PST), shifting midnight IST transactions into the wrong day/week.
   - *Part D Example*: Vendor `902` record `PAY-902-01` (`2026-10-25T19:00:00Z`) is Sunday Oct 25 in UTC, but **Monday 26 Oct 2026 00:30 AM IST**.
   - *Recommended Fix*: Extract calendar parts with `Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', ... })` in `getISTParts()`.
5. **Monday–Sunday Week Boundary (`getDay() === 0` Off-by-One)**
   - *Impact*: JS `getDay()` returns `0` for Sunday; `day - 1` produces `-1`, placing Sunday transactions in the wrong week.
   - *Part D Example*: `PAY-101-03` (`2026-11-01T17:45:00Z`, Sunday 11:15 PM IST) must belong to Monday week `2026-10-26`, not `2026-11-02`.
   - *Recommended Fix*: Compute `const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;` in `getISTWeekStartKey()`.
6. **Numeric Strings Concatenated or IEEE-754 Float Drift**
   - *Impact*: Adding string fields (`"18450.50" + "24600.00"`) concatenates strings, and `Number(s) * 100` drifts on binary floats (`19.99 * 100 = 1998.9999999999998`).
   - *Part D Example*: Vendor `902` monetary strings `"18450.50"`, `"15498.41"`, `"-4250.75"`.
   - *Recommended Fix*: Parse decimal strings via integer string slicing & half-up rounding in `parseToPaisa()` and perform all totals in integer paisa.
7. **Aggregation & Negative Recovery Sign Errors**
   - *Impact*: Stripping signs or using `Math.abs()` hides negative refund recoveries and overstates weekly net payouts.
   - *Part D Example*: Vendor `902` recovery line `PAY-902-03` (`netAmount: "-4250.75"`, `entryType: "recovery"`).
   - *Recommended Fix*: Sum signed `netPaisa` (`15498.41 + 20664.00 - 4250.75 = 31911.66`), render negative amounts in red (`-₹4,250.75`), and surface `recoveryReason` / `failureReason`.
8. **Unsafe Rendering & Unmasked Sensitive Data**
   - *Impact*: Using `dangerouslySetInnerHTML` risks XSS, and rendering raw `before`/`after` JSON exposes PAN, Aadhaar, and bank account numbers.
   - *Part D Example*: Vendor `902` history entry `HIST-902-03` containing `bank_account` and `aadhaar_number`.
   - *Recommended Fix*: Render via JSX text nodes and pass history payloads through `formatHistoryDiff()` + `maskSensitiveValue()`.
9. **React List Keys Using Array Index**
   - *Impact*: Keying expandable accordions or trip rows by `index` corrupts expand/collapse state on re-sort or deep link.
   - *Part D Example*: Deep link `?id=101&tab=money&week=2026-10-26`.
   - *Recommended Fix*: Key week sections by `week.weekStartKey` and trip rows by `item.id`.

---

## 7. Implementation Decisions, Media Licensing, AI Tools & Hours

- **Media Assets (`public/media/` & `src/data/media.js`)**: All 13 Indian destination photos (`hero-ladakh.jpg`, `kedarkantha.jpg`, `hampta-pass.jpg`, `valley-of-flowers.jpg`, `spiti-valley.jpg`, `pangong-lake.jpg`, `munnar.jpg`, `tawang.jpg`, `kanchenjunga.jpg`, `rishikesh.jpg`, `nainital.jpg`, `shillong.jpg`, `goechala.jpg`) and `himalayas-hero.webm` were sourced from Wikimedia Commons and stored locally so there are zero external hotlink/CORS failures. Video mounting is deferred 200ms after initial paint so LCP and `window.load` remain fast.
- **Independent Decisions**:
  - Pre-masked PAN, Aadhaar, and bank account numbers at the mock API boundary (`fetchVendorBusiness`) and provided `redactForLogging` so unmasked PII never enters UI state or logs.
  - Preserved list filter/page query parameters across profile visits via router state + `sessionStorage` so `Back to Vendors` restores the exact previous view.
  - Selected `#1E6FA8` / `#17466B` for white-text primary buttons alongside `#328BCB` / `#D9EEFC` accents so all interactive controls pass WCAG 2 AA contrast (>= 4.5:1) verified by Axe.
- **AI Tools Used**: Gemini coding assistant for architecture scaffolding, Light Blue UI/UX redesign, motion engineering, unit/E2E test authoring, and documentation.
- **Total Development Hours**: ~6.5 hours.

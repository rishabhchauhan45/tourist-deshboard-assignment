import { ALL_VENDORS_SEED } from '../data/vendors';
import { getMoneyRecordsForVendor } from '../data/money';
import { generateBookingsForVendor } from '../data/bookings';
import { getTreksForVendor, INITIAL_HISTORY_BY_VENDOR } from '../data/treksAndHistory';
import { simulateApiCall } from './api';
import { canAccessMoneyTab, canChangeVendorStatus } from '../utils/permissions';
import { maskAadhaar, maskBankAccount, maskPAN } from '../utils/masking';
import { groupMoneyByISTWeeks, summarizeMoneyTotals } from '../utils/moneyGrouping';

const VENDORS_STORAGE_KEY = 'aorbo_vendors_store_v1';
const HISTORY_STORAGE_KEY = 'aorbo_history_store_v1';

function buildSeedVendors() {
  return ALL_VENDORS_SEED.map((v) => ({
    ...v,
    bankDetails: v.bankDetails ? { ...v.bankDetails } : null,
  }));
}

function buildSeedHistoryMap(vendors) {
  const map = new Map();
  for (const v of vendors) {
    const seeded = INITIAL_HISTORY_BY_VENDOR[v.id] || [
      {
        id: `HIST-${v.id}-01`,
        actorName: 'System Onboarding',
        actorRole: 'ADMIN',
        action: 'Vendor Profile Created',
        changedAt: v.joinedAt,
        before: { status: 'new' },
        after: { status: v.status, kyc_status: v.kycStatus },
      },
    ];
    map.set(v.id, [...seeded]);
  }
  return map;
}

function loadVendorStore() {
  const seed = buildSeedVendors();
  if (typeof window === 'undefined') return seed;
  try {
    const raw = window.localStorage.getItem(VENDORS_STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return seed;
    // Merge persisted mutable status/audit fields onto seed so media/fields stay up to date
    const byId = new Map(parsed.map((item) => [String(item.id), item]));
    return seed.map((base) => {
      const saved = byId.get(String(base.id));
      if (!saved) return base;
      return {
        ...base,
        status: saved.status ?? base.status,
        suspensionReason: saved.suspensionReason ?? base.suspensionReason,
        suspensionEndDate: saved.suspensionEndDate ?? base.suspensionEndDate,
        banReason: saved.banReason ?? base.banReason,
        payoutPaused: saved.payoutPaused ?? base.payoutPaused,
        payoutPauseReason: saved.payoutPauseReason ?? base.payoutPauseReason,
      };
    });
  } catch {
    return seed;
  }
}

function loadHistoryStore(vendors) {
  const map = buildSeedHistoryMap(vendors);
  if (typeof window === 'undefined') return map;
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return map;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return map;
    for (const [id, entries] of Object.entries(parsed)) {
      if (Array.isArray(entries)) {
        map.set(String(id), entries);
      }
    }
    return map;
  } catch {
    return map;
  }
}

function persistStores() {
  if (typeof window === 'undefined') return;
  try {
    const minimalVendors = vendorStore.map((v) => ({
      id: v.id,
      status: v.status,
      suspensionReason: v.suspensionReason,
      suspensionEndDate: v.suspensionEndDate,
      banReason: v.banReason,
      payoutPaused: v.payoutPaused,
      payoutPauseReason: v.payoutPauseReason,
    }));
    window.localStorage.setItem(VENDORS_STORAGE_KEY, JSON.stringify(minimalVendors));
    const histObj = {};
    for (const [k, val] of historyStore.entries()) {
      histObj[k] = val;
    }
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(histObj));
  } catch {
    // ignore storage quota errors
  }
}

let vendorStore = loadVendorStore();
let historyStore = loadHistoryStore(vendorStore);

export function resetDemoData() {
  vendorStore = buildSeedVendors();
  historyStore = buildSeedHistoryMap(vendorStore);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(VENDORS_STORAGE_KEY);
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      window.localStorage.removeItem('aorbo_notifications_v1');
      window.localStorage.removeItem('aorbo_support_tickets_v1');
    } catch {
      // ignore
    }
  }
}

function cloneSafeVendorSummary(v) {
  return {
    id: v.id,
    vin: v.vin,
    businessName: v.businessName,
    logoInitials: v.logoInitials,
    logoColor: v.logoColor,
    coverPhoto: v.coverPhoto,
    contactPerson: v.contactPerson,
    city: v.city,
    state: v.state,
    email: v.email,
    phone: v.phone,
    status: v.status,
    isTestAccount: v.isTestAccount,
    hasPayoutProblem: v.hasPayoutProblem,
    payoutPaused: v.payoutPaused,
    payoutPauseReason: v.payoutPauseReason,
    suspensionReason: v.suspensionReason,
    suspensionEndDate: v.suspensionEndDate,
    banReason: v.banReason,
    totalTreks: v.totalTreks,
    bookingsCount: v.bookingsCount,
    salesPaisa: v.salesPaisa,
    joinedAt: v.joinedAt,
    lastActiveAt: v.lastActiveAt,
  };
}

function matchesSearch(vendor, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    vendor.businessName.toLowerCase().includes(q) ||
    vendor.vin.toLowerCase().includes(q) ||
    vendor.id.toLowerCase().includes(q) ||
    vendor.phone.toLowerCase().includes(q) ||
    vendor.email.toLowerCase().includes(q) ||
    vendor.city.toLowerCase().includes(q)
  );
}

function filterAndSortVendors({ search = '', status = 'all', has_treks = 'all', sort = 'newest', show_test = false }) {
  const baseList = vendorStore.filter((v) => (show_test ? true : !v.isTestAccount));

  const summaryCounts = {
    all: baseList.length,
    active: baseList.filter((v) => v.status === 'active').length,
    waiting: baseList.filter((v) => v.status === 'waiting').length,
    blocked: baseList.filter((v) => v.status === 'suspended' || v.status === 'banned').length,
    problems: baseList.filter((v) => v.hasPayoutProblem || v.payoutPaused).length,
  };

  let filtered = baseList.filter((v) => matchesSearch(v, search));

  if (status && status !== 'all') {
    if (status === 'blocked') {
      filtered = filtered.filter((v) => v.status === 'suspended' || v.status === 'banned');
    } else if (status === 'problems') {
      filtered = filtered.filter((v) => v.hasPayoutProblem || v.payoutPaused);
    } else {
      filtered = filtered.filter((v) => v.status === status);
    }
  }

  if (has_treks === 'has_treks' || has_treks === 'true') {
    filtered = filtered.filter((v) => v.totalTreks > 0);
  } else if (has_treks === 'no_treks' || has_treks === 'false') {
    filtered = filtered.filter((v) => v.totalTreks === 0);
  }

  filtered.sort((a, b) => {
    switch (sort) {
      case 'oldest':
        return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
      case 'most_bookings':
        return b.bookingsCount - a.bookingsCount;
      case 'most_sales':
        return b.salesPaisa - a.salesPaisa;
      case 'name_asc':
        return a.businessName.localeCompare(b.businessName);
      case 'newest':
      default:
        return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
    }
  });

  return { filtered, summaryCounts };
}

/**
 * GET /api/admin/vendors?search=&status=&has_treks=&sort=&show_test=&page=&limit=20
 */
export async function fetchVendors(params = {}, signal) {
  const {
    search = '',
    status = 'all',
    has_treks = 'all',
    sort = 'newest',
    show_test = false,
    page = 1,
    limit = 20,
  } = params;

  const queryStr = `GET /api/admin/vendors?search=${encodeURIComponent(search)}&status=${status}&has_treks=${has_treks}&sort=${sort}&show_test=${show_test}&page=${page}&limit=${limit}`;

  return simulateApiCall(
    queryStr,
    () => {
      const { filtered, summaryCounts } = filterAndSortVendors({
        search,
        status,
        has_treks,
        sort,
        show_test,
      });

      const safePage = Math.max(1, Number(page) || 1);
      const safeLimit = Math.max(1, Number(limit) || 20);
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / safeLimit));
      const clampedPage = Math.min(safePage, totalPages);
      const startIndex = (clampedPage - 1) * safeLimit;
      const items = filtered.slice(startIndex, startIndex + safeLimit).map(cloneSafeVendorSummary);

      return {
        items,
        total,
        page: clampedPage,
        limit: safeLimit,
        totalPages,
        summaryCounts,
      };
    },
    { signal }
  );
}

/**
 * Export filtered vendor dataset across all pages (up to 5,000 records).
 */
export async function fetchFilteredVendorsForExport(params = {}, signal) {
  return simulateApiCall(
    'GET /api/admin/vendors/export',
    () => {
      const { filtered } = filterAndSortVendors(params);
      return filtered.slice(0, 5000).map(cloneSafeVendorSummary);
    },
    { signal, skipRandomFailure: true }
  );
}

/**
 * GET /api/admin/vendors/:id
 */
export async function fetchVendorById(id, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}`,
    () => {
      const vendor = vendorStore.find((v) => v.id === String(id) || v.vin === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: `Vendor "${id}" was not found.` };
      }
      return cloneSafeVendorSummary(vendor);
    },
    { signal }
  );
}

/**
 * GET /api/admin/vendors/:id/overview
 */
export async function fetchVendorOverview(id, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}/overview`,
    () => {
      const vendor = vendorStore.find((v) => v.id === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: 'Vendor overview unavailable.' };
      }
      return {
        upcomingDepartures: vendor.upcomingDepartures,
        totalBookings: vendor.bookingsCount,
        totalSalesPaisa: vendor.salesPaisa,
        cancellationRate: vendor.cancellationRate,
        avgRating: vendor.avgRating,
        openTickets: vendor.openTickets,
        lastActiveAt: vendor.lastActiveAt,
        monthlyPerformance: vendor.monthlyPerformance,
      };
    },
    { signal }
  );
}

/**
 * GET /api/admin/vendors/:id/business
 * Always returns masked PAN, Aadhaar, and bank account numbers.
 */
export async function fetchVendorBusiness(id, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}/business`,
    () => {
      const vendor = vendorStore.find((v) => v.id === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: 'Business details not found.' };
      }
      return {
        businessName: vendor.businessName,
        businessAddress: vendor.businessAddress,
        contactPerson: vendor.contactPerson,
        email: vendor.email,
        phone: vendor.phone,
        kycStatus: vendor.kycStatus,
        panMasked: maskPAN(vendor.pan),
        aadhaarMasked: maskAadhaar(vendor.aadhaar),
        bankDetails: {
          accountHolder: vendor.bankDetails.accountHolder,
          bankName: vendor.bankDetails.bankName,
          accountNumberMasked: maskBankAccount(vendor.bankDetails.accountNumber),
          ifsc: vendor.bankDetails.ifsc,
        },
      };
    },
    { signal }
  );
}

/**
 * GET /api/admin/vendors/:id/treks
 */
export async function fetchVendorTreks(id, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}/treks`,
    () => {
      const vendor = vendorStore.find((v) => v.id === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: 'Vendor treks not found.' };
      }
      return getTreksForVendor(vendor);
    },
    { signal }
  );
}

/**
 * GET /api/admin/vendors/:id/bookings?show=upcoming&page=1
 */
export async function fetchVendorBookings(id, { show = 'upcoming', page = 1, limit = 10 } = {}, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}/bookings?show=${show}&page=${page}`,
    () => {
      const vendor = vendorStore.find((v) => v.id === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: 'Vendor bookings not found.' };
      }
      const all = generateBookingsForVendor(vendor);
      const counts = {
        upcoming: all.filter((b) => b.category === 'upcoming').length,
        past: all.filter((b) => b.category === 'past').length,
        cancelled: all.filter((b) => b.category === 'cancelled').length,
      };
      const filtered = all.filter((b) => b.category === show);
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const clampedPage = Math.min(Math.max(1, page), totalPages);
      const start = (clampedPage - 1) * limit;

      return {
        items: filtered.slice(start, start + limit),
        counts,
        total,
        page: clampedPage,
        limit,
        totalPages,
      };
    },
    { signal }
  );
}

/**
 * GET /api/admin/vendors/:id/money
 * Enforces RBAC: SUPPORT role receives 403 Forbidden.
 */
export async function fetchVendorMoney(id, role, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}/money`,
    () => {
      if (!canAccessMoneyTab(role)) {
        return {
          __httpError: true,
          statusCode: 403,
          message: '403 Forbidden: Your role (Support) does not have permission to view vendor financial records.',
        };
      }
      const vendor = vendorStore.find((v) => v.id === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: 'Vendor money records not found.' };
      }
      const rawLines = getMoneyRecordsForVendor(vendor);
      const weeks = groupMoneyByISTWeeks(rawLines);
      const totals = summarizeMoneyTotals(weeks);
      return {
        weeks,
        totals,
        payoutPaused: vendor.payoutPaused,
        payoutPauseReason: vendor.payoutPauseReason,
      };
    },
    { signal }
  );
}

/**
 * GET /api/admin/vendors/:id/history
 */
export async function fetchVendorHistory(id, signal) {
  return simulateApiCall(
    `GET /api/admin/vendors/${id}/history`,
    () => {
      const vendor = vendorStore.find((v) => v.id === String(id));
      if (!vendor) {
        return { __httpError: true, statusCode: 404, message: 'Vendor history not found.' };
      }
      const list = historyStore.get(vendor.id) || [];
      // Always newest first
      return [...list].sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());
    },
    { signal }
  );
}

/**
 * POST /api/admin/vendors/:id/status
 * Enforces RBAC (ADMIN only) and validates suspend/ban payloads.
 */
export async function updateVendorStatus(id, payload, { role, actorName = 'Aarav Sharma (Admin)' } = {}, signal) {
  return simulateApiCall(
    `POST /api/admin/vendors/${id}/status`,
    () => {
      if (!canChangeVendorStatus(role)) {
        return {
          __httpError: true,
          statusCode: 403,
          message: `403 Forbidden: Role "${role}" cannot modify vendor account status.`,
        };
      }

      const idx = vendorStore.findIndex((v) => v.id === String(id));
      if (idx === -1) {
        return { __httpError: true, statusCode: 404, message: 'Vendor not found.' };
      }

      const { action, reason = '', endDate = '' } = payload || {};
      if (action === 'suspend') {
        if (!reason.trim()) {
          return { __httpError: true, statusCode: 400, message: 'Suspension reason is required.' };
        }
        if (!endDate) {
          return { __httpError: true, statusCode: 400, message: 'Suspension end date is required.' };
        }
      } else if (action === 'ban') {
        if (!reason.trim()) {
          return { __httpError: true, statusCode: 400, message: 'Ban reason is required.' };
        }
      } else if (action !== 'reactivate') {
        return { __httpError: true, statusCode: 400, message: 'Unsupported status action.' };
      }

      const current = vendorStore[idx];
      const beforeSnapshot = {
        status: current.status,
        suspensionReason: current.suspensionReason || null,
        suspensionEndDate: current.suspensionEndDate || null,
        banReason: current.banReason || null,
      };

      const nextVendor = { ...current };
      let actionTitle = '';

      if (action === 'suspend') {
        nextVendor.status = 'suspended';
        nextVendor.suspensionReason = reason.trim();
        nextVendor.suspensionEndDate = endDate;
        nextVendor.banReason = '';
        actionTitle = 'Vendor Account Suspended';
      } else if (action === 'ban') {
        nextVendor.status = 'banned';
        nextVendor.banReason = reason.trim();
        nextVendor.suspensionReason = '';
        nextVendor.suspensionEndDate = '';
        actionTitle = 'Vendor Account Banned';
      } else {
        nextVendor.status = 'active';
        nextVendor.suspensionReason = '';
        nextVendor.suspensionEndDate = '';
        nextVendor.banReason = '';
        actionTitle = 'Vendor Account Reactivated';
      }

      vendorStore[idx] = nextVendor;

      const afterSnapshot = {
        status: nextVendor.status,
        suspensionReason: nextVendor.suspensionReason || null,
        suspensionEndDate: nextVendor.suspensionEndDate || null,
        banReason: nextVendor.banReason || null,
      };

      const prevHistory = historyStore.get(current.id) || [];
      historyStore.set(current.id, [
        {
          id: `HIST-${current.id}-${Date.now()}`,
          actorName,
          actorRole: role,
          action: actionTitle,
          changedAt: new Date().toISOString(),
          before: beforeSnapshot,
          after: afterSnapshot,
        },
        ...prevHistory,
      ]);

      persistStores();

      return cloneSafeVendorSummary(nextVendor);
    },
    { signal }
  );
}

/**
 * Instant search suggestions for the TopNavbar global search dropdown.
 */
export function searchVendorSuggestions(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  return vendorStore
    .filter((v) => !v.isTestAccount && matchesSearch(v, q))
    .slice(0, 6)
    .map(cloneSafeVendorSummary);
}

/**
 * Marketplace-level data for Overview, Bookings, Finance, Support, and Reports pages.
 */
export async function fetchMarketplaceOverview(dateRangeOrSignal = '6m', maybeSignal) {
  const dateRange = typeof dateRangeOrSignal === 'string' ? dateRangeOrSignal : '6m';
  const signal = typeof dateRangeOrSignal === 'string' ? maybeSignal : dateRangeOrSignal;

  return simulateApiCall(
    `GET /api/admin/overview?range=${dateRange}`,
    () => {
      const liveVendors = vendorStore.filter((v) => !v.isTestAccount);
      const totalSalesPaisa = liveVendors.reduce((acc, v) => acc + v.salesPaisa, 0);
      const totalBookings = liveVendors.reduce((acc, v) => acc + v.bookingsCount, 0);
      const totalTreks = liveVendors.reduce((acc, v) => acc + v.totalTreks, 0);

      // Compute marketplace-wide payout & commission figures accurately to the paisa
      const allMoneyLines = liveVendors.flatMap((v) => getMoneyRecordsForVendor(v));
      const allWeeks = groupMoneyByISTWeeks(allMoneyLines);
      const moneySummary = summarizeMoneyTotals(allWeeks);

      let pendingPayoutsPaisa = 0;
      let failedPayoutsPaisa = 0;
      for (const week of allWeeks) {
        for (const item of week.items) {
          if (item.payoutStatus === 'PROCESSING') {
            pendingPayoutsPaisa += item.netPaisa;
          } else if (item.payoutStatus === 'FAILED') {
            failedPayoutsPaisa += item.netPaisa;
          }
        }
      }

      const rangeScale =
        dateRange === '7d' ? 0.14 : dateRange === '30d' ? 0.32 : dateRange === '90d' ? 0.65 : 1;

      const baseTrend = [
        { month: 'Jul', vendors: 16, bookings: 420, revenueLakhs: 31.2 },
        { month: 'Aug', vendors: 19, bookings: 510, revenueLakhs: 38.4 },
        { month: 'Sep', vendors: 22, bookings: 605, revenueLakhs: 44.9 },
        { month: 'Oct', vendors: 24, bookings: 790, revenueLakhs: 59.6 },
        { month: 'Nov', vendors: 26, bookings: 880, revenueLakhs: 67.2 },
        { month: 'Dec', vendors: liveVendors.length, bookings: 945, revenueLakhs: 72.8 },
      ].map((pt) => ({
        ...pt,
        bookings: Math.round(pt.bookings * rangeScale),
        revenueLakhs: Number((pt.revenueLakhs * rangeScale).toFixed(1)),
      }));

      const recentBookings = [];
      for (const v of liveVendors.filter((x) => x.bookingsCount > 0).slice(0, 5)) {
        const b = generateBookingsForVendor(v)[0];
        if (b) {
          recentBookings.push({
            ...b,
            vendorId: v.id,
            vendorName: v.businessName,
            vin: v.vin,
          });
        }
      }

      const recentActivities = [
        ...(historyStore.get('902') || []).slice(0, 2).map((h) => ({ ...h, vendorId: '902', vendorName: 'Sahyadri Ridge Trekkers' })),
        ...(historyStore.get('101') || []).slice(0, 1).map((h) => ({ ...h, vendorId: '101', vendorName: 'Himalayan Crest Expeditions' })),
        ...(historyStore.get('103') || []).slice(0, 1).map((h) => ({ ...h, vendorId: '103', vendorName: 'Zanskar Alpine Collective' })),
      ].sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());

      return {
        dateRange,
        kpis: {
          totalVendors: liveVendors.length,
          activeVendors: liveVendors.filter((v) => v.status === 'active').length,
          suspendedVendors: liveVendors.filter((v) => v.status === 'suspended').length,
          bannedVendors: liveVendors.filter((v) => v.status === 'banned').length,
          waitingApproval: liveVendors.filter((v) => v.status === 'waiting').length,
          payoutIssues: liveVendors.filter((v) => v.hasPayoutProblem || v.payoutPaused).length,
          totalBookings: Math.round(totalBookings * rangeScale),
          totalSalesPaisa: Math.round(totalSalesPaisa * rangeScale),
          commissionPaisa: Math.round(moneySummary.commissionPaisa * rangeScale),
          pendingPayoutsPaisa: Math.round(pendingPayoutsPaisa * rangeScale),
          failedPayoutsCount: moneySummary.failedCount,
          failedPayoutsPaisa,
          totalTreks,
        },
        monthlyTrend: baseTrend,
        statusDistribution: [
          { name: 'Active', value: liveVendors.filter((v) => v.status === 'active').length, color: '#249B76' },
          { name: 'Waiting', value: liveVendors.filter((v) => v.status === 'waiting').length, color: '#E6A23C' },
          { name: 'Suspended', value: liveVendors.filter((v) => v.status === 'suspended').length, color: '#E45C62' },
          { name: 'Banned', value: liveVendors.filter((v) => v.status === 'banned').length, color: '#52657A' },
        ],
        topVendors: [...liveVendors]
          .sort((a, b) => b.salesPaisa - a.salesPaisa)
          .slice(0, 5)
          .map(cloneSafeVendorSummary),
        recentBookings,
        recentActivities,
      };
    },
    { signal }
  );
}

export async function fetchMarketplaceBookings({ category = 'all', search = '' } = {}, signal) {
  return simulateApiCall(
    'GET /api/admin/bookings',
    () => {
      const sampleVendors = vendorStore.filter((v) => !v.isTestAccount && v.bookingsCount > 0).slice(0, 8);
      const rows = [];
      for (const v of sampleVendors) {
        const vb = generateBookingsForVendor(v).slice(0, 4);
        for (const b of vb) {
          rows.push({ ...b, vendorId: v.id, vendorName: v.businessName, vin: v.vin });
        }
      }
      return rows.filter((r) => {
        const catOk = category === 'all' || r.category === category;
        const q = search.trim().toLowerCase();
        const searchOk =
          !q ||
          r.id.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.vendorName.toLowerCase().includes(q) ||
          r.trekName.toLowerCase().includes(q);
        return catOk && searchOk;
      });
    },
    { signal }
  );
}

export async function fetchMarketplaceFinance(role, signal) {
  return simulateApiCall(
    'GET /api/admin/finance',
    () => {
      if (!canAccessMoneyTab(role)) {
        return {
          __httpError: true,
          statusCode: 403,
          message: '403 Forbidden: Finance console is restricted to Finance and Admin roles.',
        };
      }
      const vendorsWithMoney = vendorStore.filter((v) => !v.isTestAccount && v.bookingsCount > 0).slice(0, 10);
      const ledger = [];
      for (const v of vendorsWithMoney) {
        const lines = getMoneyRecordsForVendor(v);
        for (const l of lines) {
          ledger.push({
            ...l,
            vendorId: v.id,
            vendorName: v.businessName,
            vin: v.vin,
          });
        }
      }
      const weeks = groupMoneyByISTWeeks(ledger);
      const totals = summarizeMoneyTotals(weeks);
      return { weeks, totals, ledgerCount: ledger.length };
    },
    { signal }
  );
}

// Clean semantic aliases matching standard service naming conventions
export const getVendors = fetchVendors;
export const getVendorById = fetchVendorById;
export const getVendorOverview = fetchVendorOverview;
export const getVendorBusiness = fetchVendorBusiness;
export const getVendorTreks = fetchVendorTreks;
export const getVendorBookings = fetchVendorBookings;
export const getVendorMoney = fetchVendorMoney;
export const getVendorHistory = fetchVendorHistory;


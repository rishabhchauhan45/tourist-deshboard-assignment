import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  AlertTriangle,
  Ban,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  History,
  LayoutGrid,
  MapPin,
  Mountain,
  ShieldAlert,
  User,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { canAccessMoneyTab, canChangeVendorStatus } from '../utils/permissions';
import { formatDateIST, hasSuspensionEnded } from '../utils/date';
import {
  fetchVendorBookings,
  fetchVendorBusiness,
  fetchVendorById,
  fetchVendorHistory,
  fetchVendorMoney,
  fetchVendorOverview,
  fetchVendorTreks,
  updateVendorStatus,
} from '../services/vendorService';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState, NoAccessState } from '../components/ui/States';
import { StatusActionDialog } from '../components/profile/StatusActionDialog';
import { OverviewTab } from '../components/profile/OverviewTab';
import { BusinessTab } from '../components/profile/BusinessTab';
import { TreksTab } from '../components/profile/TreksTab';
import { BookingsTab } from '../components/profile/BookingsTab';
import { MoneyTab } from '../components/profile/MoneyTab';
import { HistoryTab } from '../components/profile/HistoryTab';
import { HERO_MEDIA } from '../data/media';

const ALL_TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutGrid },
  { key: 'business', label: 'Business', icon: Building2 },
  { key: 'treks', label: 'Treks', icon: Mountain },
  { key: 'bookings', label: 'Bookings', icon: CalendarCheck2 },
  { key: 'money', label: 'Money', icon: Wallet },
  { key: 'history', label: 'History', icon: History },
];

export default function VendorProfile({ vendorId }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { role, user } = useAuth();
  const { showToast } = useToast();

  const rawTab = searchParams.get('tab') || 'overview';
  const activeTab = ALL_TABS.some((t) => t.key === rawTab) ? rawTab : 'overview';
  const deepLinkWeek = searchParams.get('week') || '';

  const allowMoneyTab = canAccessMoneyTab(role);
  const allowStatusActions = canChangeVendorStatus(role);

  const visibleTabs = ALL_TABS.filter((t) => (t.key === 'money' ? allowMoneyTab : true));

  const [vendor, setVendor] = useState(null);
  const [vendorLoading, setVendorLoading] = useState(true);
  const [vendorError, setVendorError] = useState('');
  const vendorReqRef = useRef({ id: 0, controller: null });

  const [tabState, setTabState] = useState({});
  const tabReqRef = useRef({});
  const [bookingsFilter, setBookingsFilter] = useState('upcoming');
  const [bookingsPage, setBookingsPage] = useState(1);

  const [dialogAction, setDialogAction] = useState(null);
  const [submittingStatus, setSubmittingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');

  const loadVendorHeader = useCallback(async () => {
    vendorReqRef.current.id += 1;
    const reqId = vendorReqRef.current.id;
    vendorReqRef.current.controller?.abort();
    const controller = new AbortController();
    vendorReqRef.current.controller = controller;

    setVendorLoading(true);
    setVendorError('');
    try {
      const res = await fetchVendorById(vendorId, controller.signal);
      if (vendorReqRef.current.id !== reqId) return;
      if (res.success) {
        setVendor(res.data);
      } else {
        setVendorError(res.message);
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (vendorReqRef.current.id === reqId) setVendorError('Unable to load vendor profile.');
    } finally {
      if (vendorReqRef.current.id === reqId) setVendorLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    setTabState({});
    setBookingsFilter('upcoming');
    setBookingsPage(1);
    loadVendorHeader();
    return () => {
      vendorReqRef.current.controller?.abort();
      Object.values(tabReqRef.current).forEach((entry) => entry?.controller?.abort());
    };
  }, [vendorId, loadVendorHeader]);

  const loadTab = useCallback(
    async (tabKey, opts = {}) => {
      if (!vendorId) return;

      const prev = tabReqRef.current[tabKey];
      prev?.controller?.abort();
      const nextId = (prev?.id || 0) + 1;
      const controller = new AbortController();
      tabReqRef.current[tabKey] = { id: nextId, controller };

      setTabState((s) => ({
        ...s,
        [tabKey]: { ...(s[tabKey] || {}), loading: true, error: '', statusCode: null },
      }));

      try {
        let res;
        switch (tabKey) {
          case 'overview':
            res = await fetchVendorOverview(vendorId, controller.signal);
            break;
          case 'business':
            res = await fetchVendorBusiness(vendorId, controller.signal);
            break;
          case 'treks':
            res = await fetchVendorTreks(vendorId, controller.signal);
            break;
          case 'bookings':
            res = await fetchVendorBookings(
              vendorId,
              { show: opts.show ?? bookingsFilter, page: opts.page ?? bookingsPage, limit: 10 },
              controller.signal
            );
            break;
          case 'money':
            res = await fetchVendorMoney(vendorId, role, controller.signal);
            break;
          case 'history':
            res = await fetchVendorHistory(vendorId, controller.signal);
            break;
          default:
            return;
        }

        if (tabReqRef.current[tabKey]?.id !== nextId) return;

        if (res.success) {
          setTabState((s) => ({
            ...s,
            [tabKey]: { loading: false, error: '', statusCode: 200, data: res.data, loadedKey: `${tabKey}-${role}` },
          }));
        } else {
          setTabState((s) => ({
            ...s,
            [tabKey]: {
              loading: false,
              error: res.message,
              statusCode: res.statusCode || 500,
              data: s[tabKey]?.data || null,
            },
          }));
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        if (tabReqRef.current[tabKey]?.id !== nextId) return;
        setTabState((s) => ({
          ...s,
          [tabKey]: { loading: false, error: 'Failed to load tab data.', statusCode: 500 },
        }));
      }
    },
    [vendorId, role, bookingsFilter, bookingsPage]
  );

  useEffect(() => {
    const current = tabState[activeTab];
    if (activeTab === 'bookings') {
      loadTab('bookings', { show: bookingsFilter, page: bookingsPage });
      return;
    }
    if (!current || (activeTab === 'money' && current.loadedKey !== `money-${role}`)) {
      loadTab(activeTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, vendorId, role, bookingsFilter, bookingsPage]);

  const handleSelectTab = (tabKey) => {
    const next = new URLSearchParams(searchParams);
    next.set('id', vendorId);
    next.set('tab', tabKey);
    if (tabKey !== 'money') next.delete('week');
    setSearchParams(next);
  };

  const handleBackToList = () => {
    let savedSearch = location.state?.listSearch;
    if (!savedSearch) {
      try {
        savedSearch = sessionStorage.getItem('aorbo_vendor_list_search') || '';
      } catch {
        savedSearch = '';
      }
    }
    navigate(`/vendors${savedSearch || ''}`);
  };

  const handleConfirmStatusChange = async (payload) => {
    if (submittingStatus || !vendor) return;
    setSubmittingStatus(true);
    setStatusError('');

    try {
      const res = await updateVendorStatus(vendor.id, payload, {
        role,
        actorName: `${user.name} (${role})`,
      });
      if (res.success) {
        setVendor(res.data);
        setDialogAction(null);
        showToast({
          title: 'Partner Status Updated',
          message: `${res.data.businessName} is now ${res.data.status}.`,
          type: 'success',
        });
        if (tabState.history || activeTab === 'history') {
          loadTab('history');
        }
      } else {
        setStatusError(res.message || 'Status update failed.');
      }
    } catch {
      setStatusError('Network error while updating vendor status.');
    } finally {
      setSubmittingStatus(false);
    }
  };

  const currentTabState = tabState[activeTab] || { loading: true, error: '', data: null };
  const suspensionEnded = vendor?.status === 'suspended' && hasSuspensionEnded(vendor?.suspensionEndDate);

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={handleBackToList}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E6ECF5] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:border-[#3B5BDB] hover:bg-[#EEF2FF] hover:text-[#3B5BDB] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#EAF0FA]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vendors
        </button>
      </div>

      {vendorLoading ? (
        <div className="rounded-2xl border border-[#E6ECF5] bg-white p-6 dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
      ) : vendorError ? (
        <ErrorState title="Could not load vendor profile" message={vendorError} onRetry={loadVendorHeader} />
      ) : vendor ? (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]"
        >
          <div className="relative h-24 w-full overflow-hidden bg-[#1E2B45] sm:h-28">
            <img
              src={vendor.coverPhoto || HERO_MEDIA.dashboardPoster}
              alt={`${vendor.city} mountain landscape`}
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/35 to-transparent"
            />
          </div>

          <div className="px-5 pt-5 pb-0 sm:px-6 sm:pt-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div
                  className="relative z-10 -mt-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white text-base font-bold text-white shadow-md dark:border-[#121B2E] sm:h-16 sm:w-16 sm:text-lg"
                  style={{ backgroundColor: vendor.logoColor }}
                >
                  {vendor.logoInitials}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-2xl">
                      {vendor.businessName}
                    </h1>
                    <StatusBadge status={vendor.status} size="md" pulse={vendor.status === 'active'} />
                    {vendor.isTestAccount && (
                      <span className="rounded-lg bg-[#EEF2FF] px-2 py-0.5 text-xs font-semibold text-[#3B5BDB] dark:bg-[#3B5BDB]/30 dark:text-[#C7D2FE]">
                        Test Account
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52627A] dark:text-[#CBD5E1]">
                    <span className="font-mono font-semibold text-[#3B5BDB] dark:text-[#C7D2FE]">
                      {vendor.vin}
                    </span>
                    {vendor.contactPerson && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#93B4FF]" />
                        {vendor.contactPerson}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#93B4FF]" />
                      {vendor.city}, {vendor.state}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-[#52627A] dark:text-[#94A3B8]" />
                      Joined {formatDateIST(vendor.joinedAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#E6ECF5] pt-3 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0 dark:border-[#1E2B45]">
                {allowStatusActions ? (
                  <>
                    {(vendor.status === 'active' || vendor.status === 'waiting') && (
                      <button
                        type="button"
                        disabled={submittingStatus}
                        onClick={() => {
                          setStatusError('');
                          setDialogAction('suspend');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#F4D5A1] bg-[#FEF6E8] px-3.5 py-2 text-xs font-semibold text-[#945D0D] transition hover:bg-[#FDEBD0] disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-200"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Suspend
                      </button>
                    )}

                    {vendor.status !== 'banned' && (
                      <button
                        type="button"
                        disabled={submittingStatus}
                        onClick={() => {
                          setStatusError('');
                          setDialogAction('ban');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5C7C9] bg-[#FDEEEF] px-3.5 py-2 text-xs font-semibold text-[#B4232A] transition hover:bg-[#FAD7D9] disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Ban
                      </button>
                    )}

                    {(vendor.status === 'suspended' || vendor.status === 'banned' || vendor.status === 'waiting') && (
                      <button
                        type="button"
                        disabled={submittingStatus}
                        onClick={() => {
                          setStatusError('');
                          setDialogAction('reactivate');
                        }}
                        className="btn-alpine-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Reactivate
                      </button>
                    )}
                  </>
                ) : (
                  <span className="rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-3 py-1.5 text-xs font-medium text-[#52627A] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#CBD5E1]">
                    Status changes restricted to Admin
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {vendor.payoutPaused && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#F5C7C9] bg-[#FDEEEF] px-4 py-3 text-xs text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <span className="font-semibold">Payouts Paused:</span>{' '}
                    {vendor.payoutPauseReason || 'Finance review pending.'}
                  </div>
                </div>
              )}

              {vendor.status === 'suspended' && (
                <div
                  role="alert"
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                    suspensionEnded
                      ? 'border-[#F4D5A1] bg-[#FEF6E8] text-[#945D0D] dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200'
                      : 'border-[#F5C7C9] bg-[#FDEEEF] text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">
                        {suspensionEnded
                          ? `Suspension ended on ${formatDateIST(vendor.suspensionEndDate)}`
                          : `Suspended until ${formatDateIST(vendor.suspensionEndDate)}`}
                      </p>
                      <p className="mt-0.5 opacity-90">Reason: {vendor.suspensionReason}</p>
                    </div>
                  </div>
                  {suspensionEnded && allowStatusActions && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusError('');
                        setDialogAction('reactivate');
                      }}
                      className="btn-alpine-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Reactivate Partner
                    </button>
                  )}
                </div>
              )}

              {vendor.status === 'banned' && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-4 py-3 text-xs text-[#0F172A] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
                >
                  <Ban className="mt-0.5 h-4 w-4 shrink-0 text-[#B4232A]" />
                  <div>
                    <span className="font-semibold">Account Banned:</span> {vendor.banReason}
                  </div>
                </div>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Vendor profile sections"
              className="-mx-1 mt-5 flex gap-1 overflow-x-auto border-t border-[#E6ECF5] px-1 pt-1 dark:border-[#1E2B45]"
            >
              {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTab(tab.key)}
                    className={`relative inline-flex shrink-0 items-center gap-2 rounded-t-xl px-3.5 py-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] ${
                      isActive
                        ? 'text-[#3B5BDB] dark:text-white'
                        : 'text-[#52627A] hover:bg-[#F3F5FA] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-[#1E2B45]/50'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-[#3B5BDB] dark:text-[#93B4FF]' : ''
                      }`}
                    />
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="profile-tab-underline"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-[#3B5BDB] dark:bg-[#93B4FF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>
      ) : null}

      {vendor && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
          >
            {activeTab === 'money' && !allowMoneyTab ? (
              <NoAccessState
                title="403 Forbidden — Money Tab Restricted"
                message="Support role cannot access vendor financial settlements or payout details. Switch to Finance or Admin in Settings or the top-right profile menu."
              />
            ) : activeTab === 'overview' ? (
              <OverviewTab
                data={currentTabState.data}
                loading={currentTabState.loading}
                error={currentTabState.error}
                onRetry={() => loadTab('overview')}
                vendor={vendor}
              />
            ) : activeTab === 'business' ? (
              <BusinessTab
                data={currentTabState.data}
                loading={currentTabState.loading}
                error={currentTabState.error}
                onRetry={() => loadTab('business')}
              />
            ) : activeTab === 'treks' ? (
              <TreksTab
                data={currentTabState.data}
                loading={currentTabState.loading}
                error={currentTabState.error}
                onRetry={() => loadTab('treks')}
              />
            ) : activeTab === 'bookings' ? (
              <BookingsTab
                data={currentTabState.data}
                loading={currentTabState.loading}
                error={currentTabState.error}
                onRetry={() => loadTab('bookings', { show: bookingsFilter, page: bookingsPage })}
                showFilter={bookingsFilter}
                onChangeFilter={(f) => {
                  setBookingsFilter(f);
                  setBookingsPage(1);
                }}
                page={bookingsPage}
                onChangePage={(p) => setBookingsPage(p)}
              />
            ) : activeTab === 'money' ? (
              <MoneyTab
                data={currentTabState.data}
                loading={currentTabState.loading}
                error={currentTabState.error}
                statusCode={currentTabState.statusCode}
                onRetry={() => loadTab('money')}
                initialExpandedWeek={deepLinkWeek}
              />
            ) : (
              <HistoryTab
                data={currentTabState.data}
                loading={currentTabState.loading}
                error={currentTabState.error}
                onRetry={() => loadTab('history')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      )}

      <StatusActionDialog
        open={Boolean(dialogAction)}
        action={dialogAction}
        vendor={vendor}
        submitting={submittingStatus}
        error={statusError}
        onClose={() => !submittingStatus && setDialogAction(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Users,
  Clock,
  AlertOctagon,
  TrendingUp,
  IndianRupee,
  MapPin,
  Calendar,
  Activity,
  ShieldBan,
  CheckCircle2,
  TicketCheck,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import {
  MarketplaceGrowthChart,
  VendorStatusPieChart,
  BENTO_STATUS_COLORS,
} from '../components/charts/MarketplaceCharts';
import { fetchMarketplaceOverview } from '../services/vendorService';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { formatINR } from '../utils/currency';
import { formatDateIST, formatDateTimeIST } from '../utils/date';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/States';
import { StatusBadge } from '../components/ui/StatusBadge';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { Sparkline } from '../components/ui/Sparkline';
import { DESTINATION_PHOTOS } from '../data/media';

const SPOTLIGHT_REGIONS = [
  { ...DESTINATION_PHOTOS.kedarkantha, query: 'Uttarakhand' },
  { ...DESTINATION_PHOTOS.hampta, query: 'Manali' },
  { ...DESTINATION_PHOTOS.pangong, query: 'Ladakh' },
  { ...DESTINATION_PHOTOS.tawang, query: 'Tawang' },
];

const DATE_RANGES = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: '6m', label: '6M' },
];

const TODAY_AGENDA = [
  {
    id: 'ag-1',
    time: '09:00',
    duration: 'IST Dispatch',
    title: 'Hampta Pass Batch #14 Briefing',
    channel: 'Manali Base · Himalayan Crest',
    vendorId: 101,
    tone: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]',
  },
  {
    id: 'ag-2',
    time: '11:30',
    duration: 'KYC Audit',
    title: 'Sahyadri Weekly Recovery Review',
    channel: 'Finance Queue · VIN-AT-902',
    vendorId: 902,
    tone: 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
  },
  {
    id: 'ag-3',
    time: '14:15',
    duration: 'Permit Check',
    title: 'Kedarkantha Forest Pass Sign-off',
    channel: 'Sankri Range · Uttarakhand',
    vendorId: 104,
    tone: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
  },
  {
    id: 'ag-4',
    time: '17:00',
    duration: 'Settlement',
    title: 'Mon–Sun IST Payout Batch Run',
    channel: 'Axis Escrow · 28 Partners',
    vendorId: 101,
    tone: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]',
  },
];

function MiniCalendarIST() {
  const istParts = useMemo(() => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(now);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value || 1);
    const year = get('year');
    const monthIndex = get('month') - 1;
    const today = get('day');
    const monthLabel = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
      year: 'numeric',
    }).format(now);

    const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= Math.min(21, daysInMonth); d += 1) {
      cells.push(d);
    }
    return { monthLabel, today, cells };
  }, []);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-[#0F172A] dark:text-white">
          {istParts.monthLabel}
        </span>
        <div className="flex items-center gap-1 text-[#52627A] dark:text-[#94A3B8]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-[#E6ECF5] dark:border-[#1E2B45]">
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-[#E6ECF5] dark:border-[#1E2B45]">
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center text-[11px]">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <span key={d} className="font-semibold text-[#64748B] dark:text-[#94A3B8]">
            {d}
          </span>
        ))}
        {istParts.cells.map((day, idx) => {
          if (!day) return <span key={`empty-${idx}`} />;
          const isToday = day === istParts.today;
          return (
            <span
              key={day}
              className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs tabular-nums transition ${
                isToday
                  ? 'bg-[#3B5BDB] font-bold text-white shadow-sm'
                  : 'font-medium text-[#334155] hover:bg-[#F3F5FA] dark:text-[#CBD5E1] dark:hover:bg-[#1E2B45]/60'
              }`}
            >
              {String(day).padStart(2, '0')}
            </span>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#E6ECF5] pt-2.5 text-[11px] text-[#52627A] dark:border-[#1E2B45] dark:text-[#94A3B8]">
        <span>Payout Cycle</span>
        <span className="font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">Mon–Sun IST</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [dateRange, setDateRange] = useState('6m');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { startRequest, isCurrent } = useLatestRequest();

  const loadOverview = useCallback(async () => {
    const { requestId, signal } = startRequest();
    setLoading(true);
    setError('');
    try {
      const res = await fetchMarketplaceOverview(dateRange, signal);
      if (!isCurrent(requestId)) return;
      if (res.success) {
        setData(res.data);
      } else {
        setError(res.message);
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (isCurrent(requestId)) setError('Failed to load marketplace overview.');
    } finally {
      if (isCurrent(requestId)) setLoading(false);
    }
  }, [dateRange, startRequest, isCurrent]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const activeRate = useMemo(() => {
    if (!data?.kpis?.totalVendors) return 0;
    return Math.round((data.kpis.activeVendors / data.kpis.totalVendors) * 100);
  }, [data]);

  return (
    <div className="space-y-5">
      {/* Top Bento Row: Hero + IST Mini Calendar */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <WelcomeBanner
            useVideo
            title="Himalayan Marketplace Overview"
            subtitle="Monitor partner expeditions, KYC compliance, and Mon–Sun IST settlements across India."
            rightSlot={
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/vendors?status=waiting"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECF5] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#EAF0FA]"
                >
                  Waiting Queue
                </Link>
                <Link
                  to="/vendors"
                  className="btn-alpine-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.98]"
                >
                  Open Vendors
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            }
          />
        </div>
        <div className="lg:col-span-3">
          <MiniCalendarIST />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-[#E6ECF5] bg-white p-5 dark:border-[#1E2B45] dark:bg-[#121B2E]">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-4 h-8 w-20" />
              <Skeleton className="mt-3 h-3 w-36" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Unable to load overview" message={error} onRetry={loadOverview} />
      ) : (
        <>
          {/* Upper-Middle Bento: KPIs + Growth/Donut (Left 9) & Today's Agenda Rail (Right 3) */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-9">
              {/* 4 Primary KPI Stat Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Vendors',
                    rawValue: data.kpis.totalVendors,
                    delta: '+12%',
                    deltaTone: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]',
                    icon: Users,
                    iconTone: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]',
                    sparkStroke: '#3B5BDB',
                    points: [18, 20, 22, 24, 27, 29, data.kpis.totalVendors],
                    to: '/vendors',
                  },
                  {
                    label: 'Active Vendors',
                    rawValue: data.kpis.activeVendors,
                    delta: '+18%',
                    deltaTone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-200',
                    icon: CheckCircle2,
                    iconTone: 'bg-sky-50 text-sky-700 dark:bg-sky-900/35 dark:text-sky-200',
                    sparkStroke: '#0EA5E9',
                    points: [14, 15, 17, 18, 19, 20, data.kpis.activeVendors],
                    to: '/vendors?status=active',
                  },
                  {
                    label: 'Pending Verification',
                    rawValue: data.kpis.waitingApproval,
                    delta: 'KYC',
                    deltaTone: 'bg-amber-50 text-amber-800 dark:bg-amber-900/35 dark:text-amber-200',
                    icon: Clock,
                    iconTone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-200',
                    sparkStroke: '#10B981',
                    points: [5, 4, 6, 4, 3, 4, data.kpis.waitingApproval],
                    to: '/vendors?status=waiting',
                  },
                  {
                    label: 'Suspended Vendors',
                    rawValue: data.kpis.suspendedVendors,
                    delta: `${data.kpis.payoutIssues} holds`,
                    deltaTone: 'bg-rose-50 text-rose-700 dark:bg-rose-900/35 dark:text-rose-200',
                    icon: ShieldBan,
                    iconTone: 'bg-violet-50 text-violet-700 dark:bg-violet-900/35 dark:text-violet-200',
                    sparkStroke: '#7C3AED',
                    points: [2, 2, 3, 2, 4, 3, data.kpis.suspendedVendors],
                    to: '/vendors?status=blocked',
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: i * 0.03 }}
                      whileHover={{ y: -2 }}
                    >
                      <Link
                        to={card.to}
                        className="block rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card transition hover:border-[#C5D2E8] hover:shadow-card-hover dark:border-[#1E2B45] dark:bg-[#121B2E] dark:hover:border-[#3B5BDB]/50"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconTone}`}>
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="text-xs font-semibold text-[#52627A] dark:text-[#CBD5E1]">
                              {card.label}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-end justify-between gap-2">
                          <div>
                            <div className="font-display text-2xl font-bold tracking-tight tabular-nums text-[#0F172A] dark:text-white">
                              <AnimatedCounter value={card.rawValue} />
                            </div>
                            <span className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${card.deltaTone}`}>
                              {card.delta}
                            </span>
                          </div>
                          <Sparkline points={card.points} stroke={card.sparkStroke} height={26} />
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {/* Financial & Booking Settlement Strip */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  {
                    label: 'Total Bookings',
                    rawValue: data.kpis.totalBookings,
                    sub: 'Confirmed trips',
                    icon: TicketCheck,
                    tone: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]',
                    to: '/bookings',
                  },
                  {
                    label: 'Gross Revenue',
                    rawValue: data.kpis.totalSalesPaisa,
                    formatter: (n) => formatINR(n, { isPaisa: true }),
                    sub: 'Trekker GMV',
                    icon: IndianRupee,
                    tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-200',
                    to: '/vendors?sort=most_sales',
                  },
                  {
                    label: 'Platform Commission',
                    rawValue: data.kpis.commissionPaisa,
                    formatter: (n) => formatINR(n, { isPaisa: true }),
                    sub: 'Settled fee',
                    icon: TrendingUp,
                    tone: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]',
                    to: '/finance',
                  },
                  {
                    label: 'Pending Payouts',
                    rawValue: data.kpis.pendingPayoutsPaisa,
                    formatter: (n) => formatINR(n, { isPaisa: true }),
                    sub: 'Processing queue',
                    icon: Wallet,
                    tone: 'bg-amber-50 text-amber-800 dark:bg-amber-900/35 dark:text-amber-200',
                    to: '/finance',
                  },
                  {
                    label: 'Failed Payouts',
                    rawValue: data.kpis.failedPayoutsCount,
                    sub: `${formatINR(data.kpis.failedPayoutsPaisa, { isPaisa: true })} held`,
                    icon: AlertOctagon,
                    tone: 'bg-rose-50 text-rose-700 dark:bg-rose-900/35 dark:text-rose-200',
                    to: '/vendors?status=problems',
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Link
                      key={stat.label}
                      to={stat.to}
                      className="block rounded-2xl border border-[#E6ECF5] bg-white p-3.5 shadow-card transition hover:-translate-y-0.5 hover:border-[#C5D2E8] dark:border-[#1E2B45] dark:bg-[#121B2E]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#52627A] dark:text-[#94A3B8]">
                          {stat.label}
                        </span>
                        <span className={`rounded-lg p-1.5 ${stat.tone}`}>
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-base font-bold tabular-nums text-[#0F172A] dark:text-white">
                        <AnimatedCounter value={stat.rawValue} formatter={stat.formatter} />
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#52627A] dark:text-[#94A3B8]">{stat.sub}</p>
                    </Link>
                  );
                })}
              </div>

              {/* Middle Chart Row: Multi-series Growth + Donut SLA */}
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E] lg:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                        Marketplace Growth
                      </h2>
                      <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                        Track bookings, active partners, and trekker revenue over time
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-3 text-[11px] font-semibold text-[#52627A] dark:text-[#CBD5E1]">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#3B5BDB]" /> Bookings
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#10B981]" /> Revenue
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" /> Partners
                        </span>
                      </div>
                      <div
                        className="flex items-center rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-0.5 dark:border-[#1E2B45] dark:bg-[#0B1220]"
                        role="group"
                        aria-label="Dashboard date range filter"
                      >
                        {DATE_RANGES.map((r) => (
                          <button
                            key={r.key}
                            type="button"
                            onClick={() => setDateRange(r.key)}
                            aria-pressed={dateRange === r.key}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                              dateRange === r.key
                                ? 'bg-white text-[#3B5BDB] shadow-sm dark:bg-[#1E2B45] dark:text-white'
                                : 'text-[#52627A] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white'
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <MarketplaceGrowthChart data={data.monthlyTrend} />
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E] lg:col-span-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      Partner Status & SLA
                    </h2>
                    <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                      Live marketplace compliance distribution
                    </p>
                  </div>
                  <VendorStatusPieChart data={data.statusDistribution} activeRate={activeRate} />
                  <div className="space-y-1.5">
                    {data.statusDistribution.map((s) => (
                      <div
                        key={s.name}
                        className="flex items-center justify-between rounded-xl px-2 py-1 text-xs"
                      >
                        <span className="flex items-center gap-2 font-medium text-[#52627A] dark:text-[#CBD5E1]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: BENTO_STATUS_COLORS[s.name] || s.color }}
                          />
                          {s.name}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#0F172A] dark:text-white">
                          {s.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Rail: Today's Departures & Alerts Agenda */}
            <aside className="flex flex-col justify-between rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E] lg:col-span-3">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                      Today
                    </h2>
                    <span className="text-[11px] font-medium text-[#52627A] dark:text-[#94A3B8]">
                      · 4 events
                    </span>
                  </div>
                  <Link
                    to="/bookings"
                    className="text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#93B4FF]"
                  >
                    View all →
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {TODAY_AGENDA.map((item) => (
                    <Link
                      key={item.id}
                      to={`/vendors?id=${item.vendorId}`}
                      className="block rounded-xl border border-[#E6ECF5] bg-[#F8FAFC] p-3 transition hover:border-[#3B5BDB]/40 hover:bg-[#EEF2FF]/50 dark:border-[#1E2B45] dark:bg-[#0B1220]/70 dark:hover:border-[#3B5BDB]/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold tabular-nums text-[#0F172A] dark:text-white">
                          {item.time}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.tone}`}>
                          {item.duration}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-[#0F172A] dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                        {item.channel}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3 dark:border-[#1E2B45] dark:bg-[#0B1220]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-white">
                  <Calendar className="h-3.5 w-3.5 text-[#3B5BDB]" aria-hidden="true" />
                  <span>IST Window Active</span>
                </div>
                <p className="mt-1 text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                  All Monday–Sunday settlements compute in Asia/Kolkata paisa precision.
                </p>
              </div>
            </aside>
          </div>

          {/* Bottom 3-Column Bento Strip (matching reference) */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Col 1: Partner Payout & Volume Progress */}
            <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E] lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                    Top Revenue Trekking Partners
                  </h2>
                  <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                    Volume share across verified Himalayan operators
                  </p>
                </div>
                <Link
                  to="/vendors?sort=most_sales"
                  className="text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#93B4FF]"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-3">
                {data.topVendors.slice(0, 4).map((v) => {
                  const maxSales = Math.max(1, data.topVendors[0]?.salesPaisa || 1);
                  const pct = Math.max(18, Math.round((v.salesPaisa / maxSales) * 100));
                  return (
                    <Link
                      key={v.id}
                      to={`/vendors?id=${v.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-transparent px-2 py-2 transition hover:border-[#E6ECF5] hover:bg-[#F8FAFC] dark:hover:border-[#1E2B45] dark:hover:bg-[#0B1220]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold text-white"
                          style={{ backgroundColor: v.logoColor }}
                        >
                          {v.logoInitials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                            {v.businessName}
                          </p>
                          <p className="truncate text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                            {v.city} · {v.bookingsCount} bookings
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <div className="hidden w-20 sm:block">
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F8] dark:bg-[#1E2B45]">
                            <div
                              className="h-full rounded-full bg-[#3B5BDB]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold tabular-nums text-[#0F172A] dark:text-white">
                          {formatINR(v.salesPaisa, { isPaisa: true })}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Col 2: Recent Bookings with Status */}
            <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E] lg:col-span-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                    Recent Bookings
                  </h2>
                  <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                    Latest trekker departures
                  </p>
                </div>
                <Link
                  to="/bookings"
                  className="text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#93B4FF]"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-2.5">
                {data.recentBookings.slice(0, 4).map((b) => (
                  <Link
                    key={b.id}
                    to={`/vendors?id=${b.vendorId}&tab=bookings`}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#E6ECF5]/70 px-3 py-2 transition hover:border-[#3B5BDB]/40 hover:bg-[#F8FAFC] dark:border-[#1E2B45] dark:hover:bg-[#0B1220]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                        {b.customerName}
                      </p>
                      <p className="truncate text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                        {b.trekName} · {formatDateIST(b.bookingDate)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xs font-bold tabular-nums text-[#0F172A] dark:text-white">
                        {formatINR(b.amountPaisa, { isPaisa: true })}
                      </p>
                      <StatusBadge status={b.status} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Col 3: Recent Admin Audit Activity */}
            <div className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E] lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                    Recent Activity
                  </h2>
                  <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                    Compliance & KYC feed
                  </p>
                </div>
                <Activity className="h-4 w-4 text-[#3B5BDB]" aria-hidden="true" />
              </div>

              <div className="space-y-3">
                {data.recentActivities.slice(0, 4).map((act) => (
                  <Link
                    key={act.id}
                    to={`/vendors?id=${act.vendorId}&tab=history`}
                    className="flex items-start gap-2.5 rounded-xl p-2 transition hover:bg-[#F8FAFC] dark:hover:bg-[#0B1220]"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#93B4FF]">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                        {act.action}
                      </p>
                      <p className="truncate text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                        {act.vendorName}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                        {formatDateTimeIST(act.changedAt)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Featured Himalayan Corridors */}
          <section className="rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
                  Featured Himalayan & Expedition Corridors
                </h2>
                <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                  Click a corridor to filter regional trekking partners
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SPOTLIGHT_REGIONS.map((dest) => (
                <Link
                  key={dest.title}
                  to={`/vendors?search=${encodeURIComponent(dest.query)}`}
                  className="group relative overflow-hidden rounded-xl border border-[#E6ECF5] bg-[#1E2B45] dark:border-[#1E2B45]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={dest.src}
                      alt={dest.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3.5 text-white">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#C7D2FE]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {dest.region}
                    </div>
                    <p className="mt-0.5 text-sm font-semibold leading-snug">{dest.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

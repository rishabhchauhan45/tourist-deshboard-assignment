import { useCallback, useEffect, useState } from 'react';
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
} from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import {
  RevenueChart,
  BookingActivityChart,
  VendorGrowthChart,
  VendorStatusPieChart,
} from '../components/charts/MarketplaceCharts';
import { fetchMarketplaceOverview } from '../services/vendorService';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { formatINR } from '../utils/currency';
import { formatDateIST, formatDateTimeIST } from '../utils/date';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/States';
import { StatusBadge } from '../components/ui/StatusBadge';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { DESTINATION_PHOTOS } from '../data/media';

const SPOTLIGHT_REGIONS = [
  { ...DESTINATION_PHOTOS.kedarkantha, query: 'Uttarakhand' },
  { ...DESTINATION_PHOTOS.hampta, query: 'Manali' },
  { ...DESTINATION_PHOTOS.pangong, query: 'Ladakh' },
  { ...DESTINATION_PHOTOS.tawang, query: 'Tawang' },
];

const DATE_RANGES = [
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
  { key: '6m', label: '6 Months' },
];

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

  return (
    <div className="space-y-6">
      <WelcomeBanner
        useVideo
        title="Himalayan Marketplace Overview"
        subtitle="Real-time expedition partner activity, destination demand, and weekly INR settlements across India."
        rightSlot={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/vendors?status=waiting"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              Review Waiting Approvals
            </Link>
            <Link
              to="/vendors"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E6FA8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#17466B] active:scale-[0.98]"
            >
              Open Vendor Directory
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        }
      />

      {/* Date Range Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCEAF4] bg-white px-4 py-3 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#263746] dark:text-[#EAF5FC]">
          <Calendar className="h-4 w-4 text-[#328BCB]" />
          <span>Reporting Window</span>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dashboard date range filter">
          {DATE_RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setDateRange(r.key)}
              aria-pressed={dateRange === r.key}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                dateRange === r.key
                  ? 'bg-[#1E6FA8] text-white'
                  : 'bg-[#F0F7FC] text-[#263746] hover:bg-[#D9EEFC] dark:bg-[#17466B]/40 dark:text-[#EAF5FC]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[#DCEAF4] bg-white p-5 dark:border-[#1F496B] dark:bg-[#122436]">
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
          {/* Primary Vendor KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Total Vendors',
                rawValue: data.kpis.totalVendors,
                sub: `${data.kpis.activeVendors} active · ${data.kpis.totalTreks} treks`,
                icon: Users,
                accent: 'bg-[#D9EEFC] text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]',
                to: '/vendors',
              },
              {
                label: 'Active Vendors',
                rawValue: data.kpis.activeVendors,
                sub: `${data.kpis.totalBookings.toLocaleString('en-IN')} bookings in window`,
                icon: CheckCircle2,
                accent: 'bg-[#EBF7F3] text-[#177356] dark:bg-[#177356]/30 dark:text-emerald-200',
                to: '/vendors?status=active',
              },
              {
                label: 'Pending Verification',
                rawValue: data.kpis.waitingApproval,
                sub: 'KYC & mountain permit review',
                icon: Clock,
                accent: 'bg-[#FEF6E8] text-[#945D0D] dark:bg-amber-900/40 dark:text-amber-200',
                to: '/vendors?status=waiting',
              },
              {
                label: 'Suspended Vendors',
                rawValue: data.kpis.suspendedVendors,
                sub: `${data.kpis.bannedVendors} banned · ${data.kpis.payoutIssues} payout holds`,
                icon: ShieldBan,
                accent: 'bg-[#FDEEEF] text-[#B4232A] dark:bg-rose-900/40 dark:text-rose-200',
                to: '/vendors?status=blocked',
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                  whileHover={{ y: -2 }}
                >
                  <Link
                    to={card.to}
                    className="block rounded-xl border border-white/70 bg-white/95 p-5 shadow-card backdrop-blur-sm transition-shadow duration-200 hover:border-[#B4D8F2] hover:shadow-card-hover dark:border-white/10 dark:bg-[#111C2E]/95 dark:hover:border-[#328BCB]/45"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#52657A] dark:text-[#9EC6E6]">
                        {card.label}
                      </span>
                      <span className={`rounded-lg p-2 ${card.accent}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums text-[#263746] dark:text-white">
                      <AnimatedCounter value={card.rawValue} />
                    </div>
                    <p className="mt-1 text-xs text-[#52657A] dark:text-[#B5CDE0]">{card.sub}</p>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Financial & Booking Statistics Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                label: 'Total Bookings',
                rawValue: data.kpis.totalBookings,
                sub: 'Confirmed & completed trips',
                icon: TicketCheck,
                tone: 'text-[#17466B] bg-[#D9EEFC]',
                to: '/bookings',
              },
              {
                label: 'Gross Revenue',
                rawValue: data.kpis.totalSalesPaisa,
                formatter: (n) => formatINR(n, { isPaisa: true }),
                sub: 'Total trekker GMV',
                icon: IndianRupee,
                tone: 'text-[#177356] bg-[#EBF7F3]',
                to: '/vendors?sort=most_sales',
              },
              {
                label: 'Platform Commission',
                rawValue: data.kpis.commissionPaisa,
                formatter: (n) => formatINR(n, { isPaisa: true }),
                sub: 'Settled marketplace fee',
                icon: TrendingUp,
                tone: 'text-[#17466B] bg-[#EAF5FC]',
                to: '/finance',
              },
              {
                label: 'Pending Payouts',
                rawValue: data.kpis.pendingPayoutsPaisa,
                formatter: (n) => formatINR(n, { isPaisa: true }),
                sub: 'In processing queue',
                icon: Wallet,
                tone: 'text-[#945D0D] bg-[#FEF6E8]',
                to: '/finance',
              },
              {
                label: 'Failed Payouts',
                rawValue: data.kpis.failedPayoutsCount,
                sub: `${formatINR(data.kpis.failedPayoutsPaisa, { isPaisa: true })} held`,
                icon: AlertOctagon,
                tone: 'text-[#B4232A] bg-[#FDEEEF]',
                to: '/vendors?status=problems',
              },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.1 + idx * 0.03 }}
                >
                  <Link
                    to={stat.to}
                    className="block rounded-xl border border-white/70 bg-white/95 p-4 shadow-card backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B4D8F2] hover:shadow-card-hover dark:border-white/10 dark:bg-[#111C2E]/95 dark:hover:border-[#328BCB]/45"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52657A] dark:text-[#9EC6E6]">
                        {stat.label}
                      </span>
                      <span className={`rounded-md p-1.5 ${stat.tone}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-lg font-bold tabular-nums text-[#263746] dark:text-white">
                      <AnimatedCounter value={stat.rawValue} formatter={stat.formatter} />
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#52657A] dark:text-[#B5CDE0]">{stat.sub}</p>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Revenue + Booking Activity Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-xl border border-white/70 bg-white/95 p-5 shadow-card backdrop-blur-sm dark:border-white/10 dark:bg-[#111C2E]/95"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                    Revenue Momentum (INR Lakhs)
                  </h2>
                  <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                    Gross merchandise value across Indian corridors
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C2E5D9] bg-[#EBF7F3] px-2.5 py-1 text-xs font-semibold text-[#177356]">
                  <TrendingUp className="h-3.5 w-3.5" /> +18.4%
                </span>
              </div>
              <RevenueChart data={data.monthlyTrend} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 }}
              className="rounded-xl border border-white/70 bg-white/95 p-5 shadow-card backdrop-blur-sm dark:border-white/10 dark:bg-[#111C2E]/95"
            >
              <div className="mb-4">
                <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                  Booking Activity
                </h2>
                <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                  Monthly confirmed trek departures
                </p>
              </div>
              <BookingActivityChart data={data.monthlyTrend} />
            </motion.div>
          </div>

          {/* Vendor Growth + Status Mix + Performance Overview */}
          <div className="grid gap-6 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.08 }}
              className="rounded-xl border border-white/70 bg-white/95 p-5 shadow-card backdrop-blur-sm dark:border-white/10 dark:bg-[#111C2E]/95 lg:col-span-2"
            >
              <div className="mb-4">
                <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                  Partner Onboarding Growth
                </h2>
                <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                  Cumulative verified trekking partners over 6 months
                </p>
              </div>
              <VendorGrowthChart data={data.monthlyTrend} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.1 }}
              className="rounded-xl border border-white/70 bg-white/95 p-5 shadow-card backdrop-blur-sm dark:border-white/10 dark:bg-[#111C2E]/95"
            >
              <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                Partner Status Mix
              </h2>
              <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                Live marketplace distribution
              </p>
              <VendorStatusPieChart data={data.statusDistribution} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                {data.statusDistribution.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] px-2.5 py-1.5 text-xs dark:border-[#1F496B] dark:bg-[#0D1A26]"
                  >
                    <span className="flex items-center gap-1.5 text-[#263746] dark:text-[#EAF5FC]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            s.name === 'Active'
                              ? '#249B76'
                              : s.name === 'Waiting'
                              ? '#E6A23C'
                              : s.name === 'Suspended'
                              ? '#E45C62'
                              : '#52657A',
                        }}
                      />
                      {s.name}
                    </span>
                    <span className="font-semibold text-[#263746] dark:text-white">{s.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Active Destination Corridors */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3 }}
            className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]"
          >
            <div className="mb-4">
              <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                Featured Himalayan & Expedition Corridors
              </h2>
              <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                Click a destination to filter local trekking partners
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SPOTLIGHT_REGIONS.map((dest) => (
                <Link
                  key={dest.title}
                  to={`/vendors?search=${encodeURIComponent(dest.query)}`}
                  className="group relative overflow-hidden rounded-lg border border-[#DCEAF4] bg-[#17466B] dark:border-[#1F496B]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={dest.src}
                      alt={dest.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17466B]/90 via-[#17466B]/25 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3.5 text-white">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#D9EEFC]">
                      <MapPin className="h-3 w-3" />
                      {dest.region}
                    </div>
                    <p className="mt-0.5 text-sm font-semibold leading-snug">{dest.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </motion.section>

          {/* Top Performing Vendors */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.3 }}
            className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                  Top Revenue Trekking Partners
                </h2>
                <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                  Highest grossing verified operators across the Indian Himalayas
                </p>
              </div>
              <Link to="/vendors?sort=most_sales" className="text-xs font-semibold text-[#17466B] hover:underline dark:text-[#D9EEFC]">
                Full leaderboard
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-5">
              {data.topVendors.map((v, idx) => (
                <Link
                  key={v.id}
                  to={`/vendors?id=${v.id}`}
                  className="flex flex-col justify-between rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] p-3.5 transition hover:border-[#328BCB] hover:bg-[#EAF5FC] dark:border-[#1F496B] dark:bg-[#0D1A26]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                      style={{ backgroundColor: v.logoColor }}
                    >
                      {v.logoInitials}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#52657A] dark:text-[#9EC6E6]">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="truncate text-xs font-semibold text-[#263746] dark:text-white">
                      {v.businessName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#52657A] dark:text-[#B5CDE0]">
                      {v.city} · {v.bookingsCount} bookings
                    </p>
                  </div>
                  <div className="mt-2 font-mono text-xs font-bold tabular-nums text-[#17466B] dark:text-[#D9EEFC]">
                    {formatINR(v.salesPaisa, { isPaisa: true })}
                  </div>
                </Link>
              ))}
            </div>
          </motion.section>

          {/* Recent Bookings + Recent Activities */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                    Recent Bookings
                  </h2>
                  <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                    Latest confirmed trekker reservations
                  </p>
                </div>
                <Link to="/bookings" className="text-xs font-semibold text-[#17466B] hover:underline dark:text-[#D9EEFC]">
                  View all
                </Link>
              </div>
              <div className="divide-y divide-[#DCEAF4] dark:divide-[#1F496B]">
                {data.recentBookings.map((b) => (
                  <Link
                    key={b.id}
                    to={`/vendors?id=${b.vendorId}&tab=bookings`}
                    className="flex items-center justify-between gap-3 py-3 transition hover:bg-[#EAF5FC]/70 rounded-lg px-2 dark:hover:bg-[#17466B]/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#263746] dark:text-white">
                        {b.customerName} · <span className="font-normal text-[#52657A] dark:text-[#B5CDE0]">{b.trekName}</span>
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#52657A] dark:text-[#9EC6E6]">
                        {b.id} · {formatDateIST(b.bookingDate)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xs font-bold tabular-nums text-[#263746] dark:text-white">
                        {formatINR(b.amountPaisa, { isPaisa: true })}
                      </p>
                      <StatusBadge status={b.status} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                    Recent Admin Activities
                  </h2>
                  <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
                    Compliance, payout & KYC audit feed
                  </p>
                </div>
                <Activity className="h-4 w-4 text-[#328BCB]" />
              </div>
              <div className="divide-y divide-[#DCEAF4] dark:divide-[#1F496B]">
                {data.recentActivities.map((act) => (
                  <Link
                    key={act.id}
                    to={`/vendors?id=${act.vendorId}&tab=history`}
                    className="block rounded-lg px-2 py-3 transition hover:bg-[#EAF5FC]/70 dark:hover:bg-[#17466B]/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#263746] dark:text-white">
                        {act.action}
                      </p>
                      <span className="shrink-0 text-[11px] text-[#52657A] dark:text-[#9EC6E6]">
                        {formatDateTimeIST(act.changedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#52657A] dark:text-[#B5CDE0]">
                      {act.vendorName} · By {act.actorName}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

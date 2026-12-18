import {
  CalendarClock,
  IndianRupee,
  TicketCheck,
  Star,
  LifeBuoy,
  Percent,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatINR } from '../../utils/currency';
import { formatDateTimeIST } from '../../utils/date';
import { Skeleton } from '../ui/Skeleton';
import { ErrorState } from '../ui/States';
import { AnimatedCounter } from '../ui/AnimatedCounter';

export function OverviewTab({ data, loading, error, onRetry, vendor }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-[#DCEAF4] bg-white p-4 dark:border-[#1F496B] dark:bg-[#122436]">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="mt-3 h-7 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load overview metrics" message={error} onRetry={onRetry} />;
  }

  if (!data) return null;

  const metrics = [
    {
      label: 'Upcoming Departures',
      display: <AnimatedCounter value={data.upcomingDepartures} />,
      icon: CalendarClock,
      tone: 'bg-[#D9EEFC] text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]',
    },
    {
      label: 'Total Bookings',
      display: <AnimatedCounter value={data.totalBookings} />,
      icon: TicketCheck,
      tone: 'bg-[#D9EEFC] text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]',
    },
    {
      label: 'Total Sales',
      display: (
        <AnimatedCounter
          value={data.totalSalesPaisa}
          formatter={(n) => formatINR(n, { isPaisa: true })}
        />
      ),
      icon: IndianRupee,
      tone: 'bg-[#EBF7F3] text-[#177356] dark:bg-[#177356]/30 dark:text-emerald-200',
    },
    {
      label: 'Cancellation Rate',
      display: `${data.cancellationRate}%`,
      icon: Percent,
      tone:
        data.cancellationRate > 5
          ? 'bg-[#FDEEEF] text-[#B4232A] dark:bg-rose-900/40 dark:text-rose-200'
          : 'bg-[#EBF7F3] text-[#177356] dark:bg-[#177356]/30 dark:text-emerald-200',
    },
    {
      label: 'Average Rating',
      display: data.avgRating ? `${data.avgRating} / 5.0` : 'No ratings yet',
      icon: Star,
      tone: 'bg-[#FEF6E8] text-[#945D0D] dark:bg-amber-900/40 dark:text-amber-200',
    },
    {
      label: 'Open Support Tickets',
      display: data.openTickets,
      icon: LifeBuoy,
      tone:
        data.openTickets > 2
          ? 'bg-[#FDEEEF] text-[#B4232A] dark:bg-rose-900/40 dark:text-rose-200'
          : 'bg-[#EAF5FC] text-[#17466B] dark:bg-[#17466B]/40 dark:text-[#D9EEFC]',
    },
    {
      label: 'Last Active (IST)',
      display: formatDateTimeIST(data.lastActiveAt),
      icon: Activity,
      tone: 'bg-[#EAF5FC] text-[#52657A] dark:bg-[#17466B]/40 dark:text-[#B5CDE0]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-xl border border-[#DCEAF4] bg-white p-4 shadow-card dark:border-[#1F496B] dark:bg-[#122436]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#52657A] dark:text-[#9EC6E6]">
                  {m.label}
                </span>
                <span className={`rounded-lg p-2 ${m.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 font-mono text-lg font-bold tabular-nums text-[#263746] dark:text-white">
                {m.display}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#DCEAF4] bg-white p-5 shadow-card dark:border-[#1F496B] dark:bg-[#122436] lg:col-span-2">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-[#263746] dark:text-white">
              Monthly Booking Performance
            </h3>
            <p className="text-xs text-[#52657A] dark:text-[#B5CDE0]">
              6-month seasonal expedition throughput
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyPerformance} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCEAF4" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#52657A' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#52657A' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#17466B',
                    border: '1px solid #328BCB',
                    borderRadius: '10px',
                    color: '#F0F7FC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="bookings" name="Bookings" fill="#328BCB" radius={[6, 6, 0, 0]} animationDuration={700} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {vendor?.coverPhoto && (
          <div className="overflow-hidden rounded-xl border border-[#DCEAF4] bg-white shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={vendor.coverPhoto}
                alt={`${vendor.city} operating corridor`}
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#328BCB] dark:text-[#D9EEFC]">
                Operating Region
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-[#263746] dark:text-white">
                {vendor.city}, {vendor.state}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#52657A] dark:text-[#B5CDE0]">
                Primary basecamp managed by {vendor.contactPerson || 'Partner Lead'} for scheduled seasonal batches.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

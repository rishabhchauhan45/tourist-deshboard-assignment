import { useState } from 'react';
import { CalendarCheck2, ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { TableSkeleton } from '../ui/Skeleton';
import { EmptyState, ErrorState } from '../ui/States';
import { BookingDetailDrawer } from './BookingDetailDrawer';
import { formatINR } from '../../utils/currency';
import { formatDateIST } from '../../utils/date';

const BOOKING_FILTERS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'cancelled', label: 'Cancelled' },
];

export function BookingsTab({
  data,
  loading,
  error,
  onRetry,
  showFilter,
  onChangeFilter,
  page,
  onChangePage,
}) {
  const [selectedBooking, setSelectedBooking] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Booking category filters">
        {BOOKING_FILTERS.map((f) => {
          const active = showFilter === f.key;
          const count = data?.counts?.[f.key];
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => onChangeFilter(f.key)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-[#3B5BDB] bg-[#3B5BDB] text-white'
                  : 'border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F3F5FA] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#EAF0FA] dark:hover:bg-[#1E2B45]/50'
              }`}
            >
              <span>{f.label}</span>
              {typeof count === 'number' && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/30 dark:text-[#C7D2FE]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECF5] bg-white dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : error ? (
        <ErrorState title="Could not load bookings" message={error} onRetry={onRetry} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title={`No ${showFilter} bookings`}
          description="There are no bookings matching this filter for this partner."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <div tabIndex={0} role="region" aria-label="Vendor bookings table" className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#E6ECF5] bg-[#F3F5FA] text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#94A3B8]">
                <tr>
                  <th scope="col" className="py-3.5 pl-5 pr-3">Booking ID</th>
                  <th scope="col" className="px-3 py-3.5">Customer</th>
                  <th scope="col" className="px-3 py-3.5">Trek</th>
                  <th scope="col" className="px-3 py-3.5 text-right">Amount</th>
                  <th scope="col" className="px-3 py-3.5">Booking Date</th>
                  <th scope="col" className="py-3.5 pl-3 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6ECF5] dark:divide-[#1E2B45]">
                {data.items.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setSelectedBooking(b)}
                    className="cursor-pointer transition hover:bg-[#F3F5FA] dark:hover:bg-[#1E2B45]/40"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#C7D2FE]">
                      {b.id}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-[#0F172A] dark:text-white">{b.customerName}</div>
                      <div className="text-xs text-[#52627A] dark:text-[#94A3B8]">
                        {b.seats} {b.seats === 1 ? 'trekker' : 'trekkers'} · {b.customerPhone}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[#0F172A] dark:text-[#EAF0FA]">{b.trekName}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-white">
                      {formatINR(b.amountPaisa, { isPaisa: true })}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-xs tabular-nums text-[#52627A] dark:text-[#94A3B8]">
                      {formatDateIST(b.bookingDate)}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pl-3 pr-5">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#E6ECF5] px-5 py-3 text-xs tabular-nums text-[#52627A] dark:border-[#1E2B45] dark:text-[#94A3B8]">
            <span>
              Page {data.page} of {data.totalPages} ({data.total} {showFilter} bookings · 10/page)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onChangePage(page - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E6ECF5] px-2.5 py-1 font-semibold text-[#0F172A] disabled:opacity-45 dark:border-[#1E2B45] dark:text-[#EAF0FA]"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => onChangePage(page + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E6ECF5] px-2.5 py-1 font-semibold text-[#0F172A] disabled:opacity-45 dark:border-[#1E2B45] dark:text-[#EAF0FA]"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingDetailDrawer booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
    </div>
  );
}

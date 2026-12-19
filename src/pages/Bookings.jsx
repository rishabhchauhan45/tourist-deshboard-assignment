import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ExternalLink } from 'lucide-react';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import { BookingDetailDrawer } from '../components/profile/BookingDetailDrawer';
import { fetchMarketplaceBookings } from '../services/vendorService';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { useDebounce } from '../hooks/useDebounce';
import { formatINR } from '../utils/currency';
import { formatDateIST } from '../utils/date';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { DESTINATION_PHOTOS } from '../data/media';

export default function Bookings() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const { startRequest, isCurrent } = useLatestRequest();

  const loadBookings = useCallback(async () => {
    const { requestId, signal } = startRequest();
    setLoading(true);
    setError('');
    try {
      const res = await fetchMarketplaceBookings({ category, search: debouncedSearch }, signal);
      if (!isCurrent(requestId)) return;
      if (res.success) setRows(res.data);
      else setError(res.message);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (isCurrent(requestId)) setError('Failed to load marketplace bookings.');
    } finally {
      if (isCurrent(requestId)) setLoading(false);
    }
  }, [category, debouncedSearch, startRequest, isCurrent]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  return (
    <div className="space-y-5">
      <WelcomeBanner
        compact
        photo={DESTINATION_PHOTOS.hampta.src}
        title="Marketplace Bookings"
        subtitle="Cross-partner expedition bookings, departures, and cancellation monitoring."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
        <div className="flex flex-wrap gap-2">
          {['all', 'upcoming', 'past', 'cancelled'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold capitalize transition ${
                category === cat
                  ? 'border-[#3B5BDB] bg-[#3B5BDB] text-white'
                  : 'border-[#E6ECF5] text-[#0F172A] hover:bg-[#F3F5FA] dark:border-[#1E2B45] dark:text-[#EAF0FA] dark:hover:bg-[#1E2B45]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="bookings-search" className="sr-only">
            Search bookings
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
          <input
            id="bookings-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking, trekker, partner..."
            className="w-full rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] py-2 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#3B5BDB] focus:bg-white focus:outline-none dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECF5] bg-white dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <TableSkeleton rows={6} cols={6} />
        </div>
      ) : error ? (
        <ErrorState title="Could not load bookings" message={error} onRetry={loadBookings} />
      ) : rows.length === 0 ? (
        <EmptyState title="No bookings found" description="Try another category or search term." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <div tabIndex={0} role="region" aria-label="Marketplace bookings table" className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#E6ECF5] bg-[#F3F5FA] text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#94A3B8]">
                <tr>
                  <th scope="col" className="py-3.5 pl-5 pr-3">Booking</th>
                  <th scope="col" className="px-3 py-3.5">Partner</th>
                  <th scope="col" className="px-3 py-3.5">Trekker</th>
                  <th scope="col" className="px-3 py-3.5">Trek</th>
                  <th scope="col" className="px-3 py-3.5 text-right">Amount</th>
                  <th scope="col" className="px-3 py-3.5">Booked (IST)</th>
                  <th scope="col" className="py-3.5 pl-3 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6ECF5] dark:divide-[#1E2B45]">
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedBooking(r)}
                    className="cursor-pointer transition hover:bg-[#F3F5FA] dark:hover:bg-[#1E2B45]/40"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#C7D2FE]">
                      {r.id}
                    </td>
                    <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <Link
                        to={`/vendors?id=${r.vendorId}&tab=bookings`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] hover:underline dark:text-[#C7D2FE]"
                      >
                        {r.vendorName} <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                    <td className="px-3 py-3.5 text-[#0F172A] dark:text-white">{r.customerName}</td>
                    <td className="px-3 py-3.5 text-[#52627A] dark:text-[#CBD5E1]">{r.trekName}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-white">
                      {formatINR(r.amountPaisa, { isPaisa: true })}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-xs tabular-nums text-[#52627A] dark:text-[#94A3B8]">
                      {formatDateIST(r.bookingDate)}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pl-3 pr-5">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BookingDetailDrawer booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
    </div>
  );
}

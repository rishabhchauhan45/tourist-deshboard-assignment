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
    <div className="space-y-6">
      <WelcomeBanner
        photo={DESTINATION_PHOTOS.hampta.src}
        title="Marketplace Bookings"
        subtitle="Cross-partner expedition bookings, departures, and cancellation monitoring."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCEAF4] bg-white p-4 shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
        <div className="flex flex-wrap gap-2">
          {['all', 'upcoming', 'past', 'cancelled'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold capitalize transition ${
                category === cat
                  ? 'border-[#1E6FA8] bg-[#1E6FA8] text-white'
                  : 'border-[#DCEAF4] text-[#263746] hover:bg-[#EAF5FC] dark:border-[#1F496B] dark:text-[#EAF5FC] dark:hover:bg-[#17466B]/40'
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
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52657A]" />
          <input
            id="bookings-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking, trekker, partner..."
            className="w-full rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] py-2 pl-9 pr-3 text-sm text-[#263746] focus:border-[#328BCB] focus:bg-white focus:outline-none dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#DCEAF4] bg-white dark:border-[#1F496B] dark:bg-[#122436]">
          <TableSkeleton rows={6} cols={6} />
        </div>
      ) : error ? (
        <ErrorState title="Could not load bookings" message={error} onRetry={loadBookings} />
      ) : rows.length === 0 ? (
        <EmptyState title="No bookings found" description="Try another category or search term." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#DCEAF4] bg-white shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
          <div tabIndex={0} role="region" aria-label="Marketplace bookings table" className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#DCEAF4] bg-[#EAF5FC] text-[11px] font-semibold uppercase tracking-wider text-[#52657A] dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#9EC6E6]">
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
              <tbody className="divide-y divide-[#DCEAF4] dark:divide-[#1F496B]">
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedBooking(r)}
                    className="cursor-pointer transition hover:bg-[#EAF5FC]/70 dark:hover:bg-[#17466B]/30"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-[#17466B] dark:text-[#D9EEFC]">
                      {r.id}
                    </td>
                    <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <Link
                        to={`/vendors?id=${r.vendorId}&tab=bookings`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#17466B] hover:underline dark:text-[#D9EEFC]"
                      >
                        {r.vendorName} <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                    <td className="px-3 py-3.5 text-[#263746] dark:text-white">{r.customerName}</td>
                    <td className="px-3 py-3.5 text-[#52657A] dark:text-[#B5CDE0]">{r.trekName}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-xs font-semibold text-[#263746] dark:text-white">
                      {formatINR(r.amountPaisa, { isPaisa: true })}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-xs text-[#52657A] dark:text-[#B5CDE0]">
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

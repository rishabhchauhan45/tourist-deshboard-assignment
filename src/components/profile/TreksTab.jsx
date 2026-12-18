import { motion } from 'framer-motion';
import { Mountain, MapPin, Calendar } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { TableSkeleton } from '../ui/Skeleton';
import { EmptyState, ErrorState } from '../ui/States';
import { formatINR } from '../../utils/currency';
import { getPhotoForLocation } from '../../data/media';

export function TreksTab({ data, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="rounded-xl border border-white/70 bg-white/95 dark:border-white/10 dark:bg-[#111C2E]/95">
        <TableSkeleton rows={4} cols={6} />
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load vendor treks" message={error} onRetry={onRetry} />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Mountain}
        title="No treks published yet"
        description="This partner has not submitted any trekking itineraries for approval."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((trek, idx) => {
        const fallbackPhoto = getPhotoForLocation(`${trek.name} ${trek.location}`, idx);
        const photoSrc = trek.image || fallbackPhoto.src;

        return (
          <motion.article
            key={trek.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28, delay: Math.min(idx * 0.04, 0.2) }}
            whileHover={{ y: -3 }}
            className="group overflow-hidden rounded-xl border border-white/70 bg-white/95 shadow-card transition-shadow duration-200 hover:border-[#B4D8F2] hover:shadow-card-hover dark:border-white/10 dark:bg-[#111C2E]/95 dark:hover:border-[#328BCB]/50"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#17466B]">
              <img
                src={photoSrc}
                alt={trek.name}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/85 via-[#0B1220]/20 to-transparent" />
              <div className="absolute left-3 top-3">
                <StatusBadge status={trek.approvalStatus} />
              </div>
              <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                {trek.altitude ? (
                  <span className="rounded bg-[#0B1220]/75 px-2 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
                    {trek.altitude} · {trek.durationDays}D
                  </span>
                ) : (
                  <span />
                )}
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                    trek.available ? 'bg-[#1E6FA8] text-white' : 'bg-[#263746] text-[#EAF5FC]'
                  }`}
                >
                  {trek.available ? 'Available' : 'Paused'}
                </span>
              </div>
            </div>

            <div className="p-4">
              <h3 className="font-display text-base font-semibold text-[#263746] dark:text-white">
                {trek.name}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#52657A] dark:text-[#B5CDE0]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#328BCB]" />
                <span className="truncate">{trek.location}</span>
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-[#DCEAF4] pt-3 dark:border-[#1E2F4A]">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#52657A] dark:text-[#9EC6E6]">
                    Per Trekker
                  </span>
                  <span className="font-mono text-sm font-bold tabular-nums text-[#263746] dark:text-white">
                    {formatINR(trek.pricePaisa, { isPaisa: true })}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#52657A] dark:text-[#9EC6E6]">
                    Departures
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-[#17466B] dark:text-[#D9EEFC]">
                    <Calendar className="h-3.5 w-3.5 text-[#328BCB]" />
                    {trek.departureCount} batches
                  </span>
                </div>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

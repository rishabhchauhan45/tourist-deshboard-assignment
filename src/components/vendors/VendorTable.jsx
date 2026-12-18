import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  SearchX,
} from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { TableSkeleton } from '../ui/Skeleton';
import { EmptyState, ErrorState } from '../ui/States';
import { Tooltip } from '../ui/Tooltip';
import { formatINR } from '../../utils/currency';
import { formatDateIST } from '../../utils/date';

export function VendorTable({
  vendors,
  loading,
  error,
  onRetry,
  onOpenVendor,
  onQuickPreview,
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#DCEAF4] bg-white shadow-card dark:border-[#1F496B] dark:bg-[#122436]">
        <TableSkeleton rows={8} cols={8} />
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load vendor directory" message={error} onRetry={onRetry} />;
  }

  if (!vendors || vendors.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No matching partners found"
        description="Try adjusting your search query, status filter, trek availability, or enable test accounts."
        action={
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-lg bg-[#1E6FA8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#17466B]"
          >
            Clear All Filters
          </button>
        }
      />
    );
  }

  const startRecord = (page - 1) * limit + 1;
  const endRecord = Math.min(total, page * limit);

  return (
    <div className="overflow-hidden rounded-xl border border-white/70 bg-white/95 shadow-card backdrop-blur-sm dark:border-white/10 dark:bg-[#111C2E]/95">
      <div tabIndex={0} role="region" aria-label="Vendor directory table" className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-[#DCEAF4] bg-[#EAF5FC]/90 text-[11px] font-semibold uppercase tracking-wider text-[#52657A] backdrop-blur-md dark:border-[#1E2F4A] dark:bg-[#0D1626]/90 dark:text-[#9EC6E6]">
            <tr>
              <th scope="col" className="py-3.5 pl-5 pr-3">Vendor</th>
              <th scope="col" className="px-3 py-3.5">VIN</th>
              <th scope="col" className="px-3 py-3.5">City</th>
              <th scope="col" className="px-3 py-3.5">Status</th>
              <th scope="col" className="px-3 py-3.5 text-right">Treks</th>
              <th scope="col" className="px-3 py-3.5 text-right">Bookings</th>
              <th scope="col" className="px-3 py-3.5 text-right">Sales</th>
              <th scope="col" className="px-3 py-3.5">Joined</th>
              <th scope="col" className="py-3.5 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#DCEAF4] dark:divide-[#1E2F4A]">
            {vendors.map((v, idx) => (
              <motion.tr
                key={v.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: Math.min(idx * 0.012, 0.14) }}
                onClick={() => onOpenVendor(v.id)}
                className="group cursor-pointer transition-all duration-150 hover:bg-[#EAF5FC]/85 hover:shadow-[inset_3px_0_0_#328BCB] dark:hover:bg-[#172842]/75"
              >
                <td className="py-3 pl-5 pr-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-sm ring-2 ring-[#DCEAF4] dark:ring-[#1E2F4A]"
                      style={{ backgroundColor: v.logoColor }}
                    >
                      {v.logoInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-[#263746] group-hover:text-[#17466B] dark:text-white dark:group-hover:text-[#D9EEFC]">
                          {v.businessName}
                        </span>
                        {v.isTestAccount && (
                          <span className="rounded bg-[#D9EEFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#17466B] dark:bg-[#17466B] dark:text-[#D9EEFC]">
                            TEST
                          </span>
                        )}
                      </div>
                      <span className="block truncate text-xs text-[#52657A] dark:text-[#B5CDE0]">
                        {v.contactPerson ? `${v.contactPerson} · ` : ''}
                        {v.email}
                      </span>
                    </div>
                  </div>
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs font-medium text-[#263746] dark:text-[#EAF5FC]">
                  {v.vin}
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 text-[#263746] dark:text-[#EAF5FC]">
                  {v.city}
                </td>

                <td className="whitespace-nowrap px-3 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={v.status} />
                    {(v.hasPayoutProblem || v.payoutPaused) && (
                      <span
                        title={v.payoutPauseReason || 'Payout issue detected'}
                        className="inline-flex items-center rounded-full bg-[#FDEEEF] p-1 text-[#B4232A]"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#263746] dark:text-white">
                  {v.totalTreks}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#263746] dark:text-white">
                  {v.bookingsCount.toLocaleString('en-IN')}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#263746] dark:text-white">
                  {formatINR(v.salesPaisa, { isPaisa: true })}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-xs tabular-nums text-[#52657A] dark:text-[#B5CDE0]">
                  {formatDateIST(v.joinedAt)}
                </td>

                <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {onQuickPreview && (
                      <Tooltip label="Quick preview" side="top">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickPreview(v);
                          }}
                          aria-label={`Quick preview ${v.businessName}`}
                          className="inline-flex items-center justify-center rounded-lg border border-[#DCEAF4] bg-[#F0F7FC] p-1.5 text-[#17466B] transition hover:border-[#328BCB] hover:bg-[#D9EEFC] dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenVendor(v.id);
                      }}
                      aria-label={`Open profile for ${v.businessName}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCEAF4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#17466B] transition hover:border-[#328BCB] hover:bg-[#EAF5FC] dark:border-[#1F496B] dark:bg-[#17466B]/40 dark:text-[#EAF5FC]"
                    >
                      Open
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCEAF4] px-5 py-3.5 text-xs tabular-nums text-[#52657A] dark:border-[#1F496B] dark:text-[#B5CDE0] sm:flex-row">
        <div>
          Showing <span className="font-semibold text-[#263746] dark:text-white">{startRecord}</span>–
          <span className="font-semibold text-[#263746] dark:text-white">{endRecord}</span> of{' '}
          <span className="font-semibold text-[#263746] dark:text-white">{total}</span> partners · Page{' '}
          <span className="font-semibold text-[#263746] dark:text-white">{page}</span> of{' '}
          <span className="font-semibold text-[#263746] dark:text-white">{totalPages}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCEAF4] bg-white px-3 py-1.5 font-semibold text-[#263746] transition hover:bg-[#EAF5FC] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCEAF4] bg-white px-3 py-1.5 font-semibold text-[#263746] transition hover:bg-[#EAF5FC] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1F496B] dark:bg-[#0D1A26] dark:text-[#EAF5FC]"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

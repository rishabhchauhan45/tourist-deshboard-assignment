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
      <div className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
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
            className="btn-alpine-primary rounded-xl px-4 py-2 text-xs font-semibold text-white transition"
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
    <div className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
      <div tabIndex={0} role="region" aria-label="Vendor directory table" className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-[#E6ECF5] bg-[#F3F5FA]/95 text-[11px] font-semibold uppercase tracking-wider text-[#52627A] backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#0B1220]/95 dark:text-[#94A3B8]">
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

          <tbody className="divide-y divide-[#E6ECF5] dark:divide-[#1E2B45]">
            {vendors.map((v, idx) => (
              <motion.tr
                key={v.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: Math.min(idx * 0.012, 0.14) }}
                onClick={() => onOpenVendor(v.id)}
                className="group cursor-pointer transition-all duration-150 hover:bg-[#F3F5FA]/90 hover:shadow-[inset_3px_0_0_#3B5BDB] dark:hover:bg-[#1E2B45]/45"
              >
                <td className="py-3 pl-5 pr-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm ring-2 ring-[#E6ECF5] dark:ring-[#1E2B45]"
                      style={{ backgroundColor: v.logoColor }}
                    >
                      {v.logoInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-[#0F172A] group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#C7D2FE]">
                          {v.businessName}
                        </span>
                        {v.isTestAccount && (
                          <span className="rounded-md bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#3B5BDB] dark:bg-[#3B5BDB]/30 dark:text-[#C7D2FE]">
                            TEST
                          </span>
                        )}
                      </div>
                      <span className="block truncate text-xs text-[#52627A] dark:text-[#94A3B8]">
                        {v.contactPerson ? `${v.contactPerson} · ` : ''}
                        {v.email}
                      </span>
                    </div>
                  </div>
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs font-medium text-[#0F172A] dark:text-[#EAF0FA]">
                  {v.vin}
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 text-[#0F172A] dark:text-[#EAF0FA]">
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

                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-white">
                  {v.totalTreks}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-white">
                  {v.bookingsCount.toLocaleString('en-IN')}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-white">
                  {formatINR(v.salesPaisa, { isPaisa: true })}
                </td>

                <td className="whitespace-nowrap px-3 py-3 text-xs tabular-nums text-[#52627A] dark:text-[#94A3B8]">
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
                          className="inline-flex items-center justify-center rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-1.5 text-[#0F172A] transition hover:border-[#3B5BDB] hover:bg-[#EEF2FF] hover:text-[#3B5BDB] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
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
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E6ECF5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#3B5BDB] hover:bg-[#EEF2FF] hover:text-[#3B5BDB] dark:border-[#1E2B45] dark:bg-[#1E2B45]/50 dark:text-[#EAF0FA]"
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
      <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E6ECF5] px-5 py-3.5 text-xs tabular-nums text-[#52627A] dark:border-[#1E2B45] dark:text-[#94A3B8] sm:flex-row">
        <div>
          Showing <span className="font-semibold text-[#0F172A] dark:text-white">{startRecord}</span>–
          <span className="font-semibold text-[#0F172A] dark:text-white">{endRecord}</span> of{' '}
          <span className="font-semibold text-[#0F172A] dark:text-white">{total}</span> partners · Page{' '}
          <span className="font-semibold text-[#0F172A] dark:text-white">{page}</span> of{' '}
          <span className="font-semibold text-[#0F172A] dark:text-white">{totalPages}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E6ECF5] bg-white px-3 py-1.5 font-semibold text-[#0F172A] transition hover:bg-[#F3F5FA] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E6ECF5] bg-white px-3 py-1.5 font-semibold text-[#0F172A] transition hover:bg-[#F3F5FA] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

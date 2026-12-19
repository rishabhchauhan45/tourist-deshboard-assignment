import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  IndianRupee,
  Wallet,
} from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState, ErrorState, NoAccessState } from '../ui/States';
import { formatINR } from '../../utils/currency';
import { formatDateTimeIST } from '../../utils/date';

export function MoneyTab({ data, loading, error, statusCode, onRetry, initialExpandedWeek }) {
  const [expandedWeeks, setExpandedWeeks] = useState(() =>
    initialExpandedWeek ? new Set([initialExpandedWeek]) : new Set()
  );

  useEffect(() => {
    if (!data?.weeks?.length) return;
    if (initialExpandedWeek) {
      setExpandedWeeks(new Set([initialExpandedWeek]));
    } else {
      setExpandedWeeks((prev) => (prev.size > 0 ? prev : new Set([data.weeks[0].weekStartKey])));
    }
  }, [data, initialExpandedWeek]);

  const toggleWeek = (weekKey) => {
    setExpandedWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(weekKey)) next.delete(weekKey);
      else next.add(weekKey);
      return next;
    });
  };

  if (statusCode === 403) {
    return (
      <NoAccessState
        title="No Access to Financial Records"
        message={error || 'Your role does not permit viewing vendor settlements and payout breakdowns.'}
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-[#E6ECF5] bg-white p-4 dark:border-[#1E2B45] dark:bg-[#121B2E]">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-3 h-7 w-28" />
            </div>
          ))}
        </div>
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load financial ledger" message={error} onRetry={onRetry} />;
  }

  if (!data || !data.weeks || data.weeks.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No payout records yet"
        description="Completed trips and Monday–Sunday IST weekly settlements will appear here."
      />
    );
  }

  const { totals, weeks, payoutPaused, payoutPauseReason } = data;

  return (
    <div className="space-y-5">
      {payoutPaused && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-[#F5C7C9] bg-[#FDEEEF] p-4 text-sm text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/35 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Payouts Currently Paused</p>
            <p className="mt-0.5 text-xs">
              {payoutPauseReason || 'Settlement hold active pending finance verification.'}
            </p>
          </div>
        </div>
      )}

      {/* Overall INR Totals */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Gross', paisa: totals.grossPaisa, icon: IndianRupee },
          { label: 'Total Commission', paisa: totals.commissionPaisa, icon: IndianRupee },
          { label: 'Total TDS Deducted', paisa: totals.tdsPaisa, icon: IndianRupee },
          { label: 'Net Settlement', paisa: totals.netPaisa, icon: Wallet, highlight: true },
        ].map((item) => {
          const Icon = item.icon;
          const isNeg = item.paisa < 0;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#52627A] dark:text-[#94A3B8]">
                <span>{item.label}</span>
                <Icon className="h-4 w-4 text-[#3B5BDB] dark:text-[#93B4FF]" />
              </div>
              <div
                className={`mt-2 font-mono text-xl font-bold tracking-tight tabular-nums ${
                  isNeg
                    ? 'text-[#B4232A] dark:text-rose-400'
                    : item.highlight
                    ? 'text-[#177356] dark:text-emerald-300'
                    : 'text-[#0F172A] dark:text-white'
                }`}
              >
                {formatINR(item.paisa, { isPaisa: true })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Timezone Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52627A] dark:text-[#CBD5E1]">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6ECF5] bg-white px-3 py-1 font-medium dark:border-[#1E2B45] dark:bg-[#121B2E]">
          <Clock className="h-3.5 w-3.5 text-[#3B5BDB]" />
          Grouped by Monday–Sunday weeks in <strong className="text-[#0F172A] dark:text-white">Asia/Kolkata (IST)</strong>
        </span>
        {(totals.failedCount > 0 || totals.recoveryCount > 0) && (
          <div className="flex items-center gap-2">
            {totals.failedCount > 0 && (
              <span className="rounded-full border border-[#F5C7C9] bg-[#FDEEEF] px-2.5 py-1 font-semibold text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                {totals.failedCount} Failed Payout{totals.failedCount > 1 ? 's' : ''}
              </span>
            )}
            {totals.recoveryCount > 0 && (
              <span className="rounded-full border border-[#F5C7C9] bg-[#FDEEEF] px-2.5 py-1 font-semibold text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                {totals.recoveryCount} Negative Recover{totals.recoveryCount > 1 ? 'ies' : 'y'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Expandable Monday-Sunday Week Accordions */}
      <div className="space-y-3">
        {weeks.map((week) => {
          const isOpen = expandedWeeks.has(week.weekStartKey);
          const isDeepLinked = initialExpandedWeek === week.weekStartKey;
          const weekNetNeg = week.netPaisa < 0;

          return (
            <div
              key={week.weekStartKey}
              data-week={week.weekStartKey}
              className={`overflow-hidden rounded-2xl border bg-white shadow-card transition dark:bg-[#121B2E] ${
                isDeepLinked
                  ? 'border-[#3B5BDB] ring-2 ring-[#3B5BDB]/25'
                  : 'border-[#E6ECF5] dark:border-[#1E2B45]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleWeek(week.weekStartKey)}
                aria-expanded={isOpen}
                className="grid w-full grid-cols-1 gap-3 px-5 py-4 text-left transition hover:bg-[#F3F5FA]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] dark:hover:bg-[#1E2B45]/50 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="shrink-0 rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-1.5 text-[#3B5BDB] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#C7D2FE]">
                    <motion.span
                      animate={{ rotate: isOpen ? 90 : 0 }}
                      transition={{ duration: 0.18 }}
                      className="block"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </motion.span>
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-semibold tabular-nums text-[#0F172A] dark:text-white">
                        {week.rangeLabel}
                      </span>
                      <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#3B5BDB] dark:bg-[#3B5BDB]/30 dark:text-[#C7D2FE]">
                        Week {week.weekStartKey}
                      </span>
                      {week.hasFailedPayout && (
                        <span className="rounded-full border border-[#F5C7C9] bg-[#FDEEEF] px-2 py-0.5 text-[11px] font-semibold text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                          Failed Payout
                        </span>
                      )}
                      {week.hasNegativeRecovery && (
                        <span className="rounded-full border border-[#F5C7C9] bg-[#FDEEEF] px-2 py-0.5 text-[11px] font-semibold text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                          Recovery Line
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs tabular-nums text-[#52627A] dark:text-[#94A3B8]">
                      {week.items.length} trip settlement{week.items.length === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-right sm:grid-cols-4">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                      Gross
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-white">
                      {formatINR(week.grossPaisa, { isPaisa: true })}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                      Commission
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#52627A] dark:text-[#CBD5E1]">
                      {formatINR(week.commissionPaisa, { isPaisa: true })}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                      TDS
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#52627A] dark:text-[#CBD5E1]">
                      {formatINR(week.tdsPaisa, { isPaisa: true })}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                      Net Payout
                    </span>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        weekNetNeg ? 'text-[#B4232A] dark:text-rose-400' : 'text-[#177356] dark:text-emerald-300'
                      }`}
                    >
                      {formatINR(week.netPaisa, { isPaisa: true })}
                    </span>
                  </div>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden border-t border-[#E6ECF5] dark:border-[#1E2B45]"
                  >
                    <div
                      tabIndex={0}
                      role="region"
                      aria-label={`Weekly payout lines for ${week.rangeLabel}`}
                      className="overflow-x-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB]"
                    >
                      <table className="min-w-full border-collapse text-left text-xs">
                        <thead className="bg-[#F3F5FA] text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:bg-[#0B1220] dark:text-[#94A3B8]">
                          <tr>
                            <th scope="col" className="py-3 pl-5 pr-3">Trip / Booking</th>
                            <th scope="col" className="px-3 py-3">Date & Time (IST)</th>
                            <th scope="col" className="px-3 py-3 text-right">Gross</th>
                            <th scope="col" className="px-3 py-3 text-right">Commission</th>
                            <th scope="col" className="px-3 py-3 text-right">TDS</th>
                            <th scope="col" className="px-3 py-3 text-right">Net Amount</th>
                            <th scope="col" className="py-3 pl-3 pr-5">Payout Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E6ECF5] dark:divide-[#1E2B45]">
                          {week.items.map((item) => (
                            <tr
                              key={item.id}
                              className={
                                item.isNegativeRecovery
                                  ? 'bg-[#FDEEEF]/70 dark:bg-rose-950/25'
                                  : item.isFailed
                                  ? 'bg-[#FEF6E8]/60 dark:bg-amber-950/15'
                                  : 'hover:bg-[#F3F5FA] dark:hover:bg-[#1E2B45]/40'
                              }
                            >
                              <td className="py-3 pl-5 pr-3">
                                <div className="font-semibold text-[#0F172A] dark:text-white">
                                  {item.trekName}
                                </div>
                                <div className="font-mono text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                                  {item.bookingId} · {item.utr}
                                </div>
                                {item.failureReason && (
                                  <p className="mt-1 inline-flex items-center gap-1 rounded border border-[#F5C7C9] bg-[#FDEEEF] px-2 py-0.5 text-[11px] font-medium text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                                    <AlertTriangle className="h-3 w-3 shrink-0" />
                                    {item.failureReason}
                                  </p>
                                )}
                                {item.recoveryReason && (
                                  <p className="mt-1 inline-flex items-center gap-1 rounded border border-[#F5C7C9] bg-[#FDEEEF] px-2 py-0.5 text-[11px] font-semibold text-[#B4232A] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                                    {item.recoveryReason}
                                  </p>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3 tabular-nums text-[#52627A] dark:text-[#94A3B8]">
                                {formatDateTimeIST(item.tripDate)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3 text-right font-mono font-medium tabular-nums text-[#0F172A] dark:text-white">
                                {formatINR(item.grossPaisa, { isPaisa: true })}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3 text-right font-mono tabular-nums text-[#52627A] dark:text-[#CBD5E1]">
                                {formatINR(item.commissionPaisa, { isPaisa: true })}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3 text-right font-mono tabular-nums text-[#52627A] dark:text-[#CBD5E1]">
                                {formatINR(item.tdsPaisa, { isPaisa: true })}
                              </td>
                              <td
                                className={`whitespace-nowrap px-3 py-3 text-right font-mono font-bold tabular-nums ${
                                  item.netPaisa < 0
                                    ? 'text-[#B4232A] dark:text-rose-400'
                                    : 'text-[#0F172A] dark:text-white'
                                }`}
                              >
                                {formatINR(item.netPaisa, { isPaisa: true })}
                              </td>
                              <td className="whitespace-nowrap py-3 pl-3 pr-5">
                                <StatusBadge status={item.payoutStatus} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

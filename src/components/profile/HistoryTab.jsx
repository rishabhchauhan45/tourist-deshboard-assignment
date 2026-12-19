import { motion } from 'framer-motion';
import { History, ArrowRight } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState, ErrorState } from '../ui/States';
import { formatDateTimeIST } from '../../utils/date';
import { formatHistoryDiff } from '../../utils/historyFormatter';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'SY'
  );
}

export function HistoryTab({ data, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-[#E6ECF5] bg-white p-5 dark:border-[#1E2B45] dark:bg-[#121B2E]">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="mt-3 h-3 w-72" />
            <Skeleton className="mt-3 h-12 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load audit history" message={error} onRetry={onRetry} />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No activity recorded yet"
        description="Status updates, KYC reviews, and bank changes will appear here chronologically."
      />
    );
  }

  return (
    <div className="relative space-y-4 pl-7 before:absolute before:bottom-3 before:left-3 before:top-3 before:w-px before:bg-[#E6ECF5] dark:before:bg-[#1E2B45]">
      {data.map((entry, idx) => {
        const diffLines = formatHistoryDiff(entry.before, entry.after);

        return (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            className="relative rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]"
          >
            <span className="absolute -left-[25px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#F3F5FA] bg-[#3B5BDB] dark:border-[#0B1220]" />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3B5BDB] text-xs font-bold text-white">
                  {getInitials(entry.actorName)}
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#0F172A] dark:text-white">
                    {entry.action}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#52627A] dark:text-[#94A3B8]">
                    <span className="font-medium text-[#0F172A] dark:text-white">{entry.actorName}</span>
                    <span className="rounded-md border border-[#E6ECF5] bg-[#F3F5FA] px-1.5 py-0.5 text-[10px] font-semibold text-[#3B5BDB] dark:border-[#1E2B45] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]">
                      {entry.actorRole}
                    </span>
                  </div>
                </div>
              </div>

              <time className="text-xs font-medium tabular-nums text-[#52627A] dark:text-[#94A3B8]">
                {formatDateTimeIST(entry.changedAt)}
              </time>
            </div>

            {diffLines.length > 0 && (
              <div className="mt-4 space-y-2 rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-3.5 dark:border-[#1E2B45] dark:bg-[#0B1220]">
                {diffLines.map((line) => (
                  <div key={line.key} className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="min-w-[140px] font-semibold text-[#52627A] dark:text-[#94A3B8]">
                      {line.label}:
                    </span>
                    <span className="rounded-md border border-[#E6ECF5] bg-white px-2 py-0.5 font-mono text-[11px] text-[#52627A] line-through decoration-rose-400/70 dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#94A3B8]">
                      {line.beforeDisplay}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-[#52627A]" />
                    <span className="rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#3B5BDB] dark:border-[#3B5BDB]/50 dark:bg-[#3B5BDB]/30 dark:text-white">
                      {line.afterDisplay}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

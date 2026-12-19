import { motion } from 'framer-motion';

const STATUS_STYLES = {
  active: {
    label: 'Active',
    pill: 'bg-[#EBF7F3] text-[#177356] border-[#C2E5D9] dark:bg-[#177356]/25 dark:text-emerald-200 dark:border-emerald-700/50',
    dot: 'bg-[#249B76]',
  },
  waiting: {
    label: 'Waiting Approval',
    pill: 'bg-[#FEF6E8] text-[#945D0D] border-[#F4D5A1] dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-700/50',
    dot: 'bg-[#E6A23C]',
  },
  suspended: {
    label: 'Suspended',
    pill: 'bg-[#FDEEEF] text-[#B4232A] border-[#F5C7C9] dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dot: 'bg-[#E45C62]',
  },
  banned: {
    label: 'Banned',
    pill: 'bg-[#F3F5FA] text-[#334155] border-[#CBD5E1] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    dot: 'bg-[#334155] dark:bg-slate-400',
  },
  PAID: {
    label: 'Paid',
    pill: 'bg-[#EBF7F3] text-[#177356] border-[#C2E5D9] dark:bg-[#177356]/25 dark:text-emerald-200 dark:border-emerald-700/50',
    dot: 'bg-[#249B76]',
  },
  PROCESSING: {
    label: 'Processing',
    pill: 'bg-[#EEF2FF] text-[#3B5BDB] border-[#C7D2FE] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE] dark:border-[#3B5BDB]/50',
    dot: 'bg-[#3B5BDB]',
  },
  FAILED: {
    label: 'Failed',
    pill: 'bg-[#FDEEEF] text-[#B4232A] border-[#F5C7C9] dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dot: 'bg-[#E45C62]',
  },
  RECOVERED: {
    label: 'Recovery',
    pill: 'bg-[#FDEEEF] text-[#B4232A] border-[#F5C7C9] dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dot: 'bg-[#E45C62]',
  },
  APPROVED: {
    label: 'Approved',
    pill: 'bg-[#EBF7F3] text-[#177356] border-[#C2E5D9] dark:bg-[#177356]/25 dark:text-emerald-200 dark:border-emerald-700/50',
    dot: 'bg-[#249B76]',
  },
  PENDING_REVIEW: {
    label: 'Pending Review',
    pill: 'bg-[#FEF6E8] text-[#945D0D] border-[#F4D5A1] dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-700/50',
    dot: 'bg-[#E6A23C]',
  },
  CHANGES_REQUESTED: {
    label: 'Changes Requested',
    pill: 'bg-[#FDEEEF] text-[#B4232A] border-[#F5C7C9] dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dot: 'bg-[#E45C62]',
  },
  VERIFIED: {
    label: 'KYC Verified',
    pill: 'bg-[#EBF7F3] text-[#177356] border-[#C2E5D9] dark:bg-[#177356]/25 dark:text-emerald-200 dark:border-emerald-700/50',
    dot: 'bg-[#249B76]',
  },
  RE_VERIFICATION_REQUIRED: {
    label: 'Re-verification Required',
    pill: 'bg-[#FDEEEF] text-[#B4232A] border-[#F5C7C9] dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dot: 'bg-[#E45C62]',
  },
  CONFIRMED: {
    label: 'Confirmed',
    pill: 'bg-[#EBF7F3] text-[#177356] border-[#C2E5D9] dark:bg-[#177356]/25 dark:text-emerald-200 dark:border-emerald-700/50',
    dot: 'bg-[#249B76]',
  },
  PENDING_BALANCE: {
    label: 'Balance Pending',
    pill: 'bg-[#FEF6E8] text-[#945D0D] border-[#F4D5A1] dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-700/50',
    dot: 'bg-[#E6A23C]',
  },
  COMPLETED: {
    label: 'Completed',
    pill: 'bg-[#EEF2FF] text-[#3B5BDB] border-[#C7D2FE] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE] dark:border-[#3B5BDB]/50',
    dot: 'bg-[#3B5BDB]',
  },
  CANCELLED_REFUNDED: {
    label: 'Cancelled',
    pill: 'bg-[#FDEEEF] text-[#B4232A] border-[#F5C7C9] dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dot: 'bg-[#E45C62]',
  },
};

export function StatusBadge({ status, customLabel, size = 'sm', pulse = false }) {
  const cfg = STATUS_STYLES[status] || {
    label: String(status || 'Unknown'),
    pill: 'bg-[#F3F5FA] text-[#0F172A] border-[#E6ECF5] dark:bg-[#121B2E] dark:text-[#EAF0FA] dark:border-[#1E2B45]',
    dot: 'bg-[#52627A]',
  };

  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <motion.span
      key={`${status}-${customLabel || cfg.label}`}
      initial={{ scale: 0.94, opacity: 0.75 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22 }}
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold leading-tight whitespace-nowrap ${cfg.pill} ${sizeClass}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${cfg.dot}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      </span>
      <span>{customLabel || cfg.label}</span>
    </motion.span>
  );
}

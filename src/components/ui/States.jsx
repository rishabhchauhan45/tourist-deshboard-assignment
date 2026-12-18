import { AlertTriangle, RefreshCw, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export function ErrorState({ title = 'Unable to load data', message, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[#F5C7C9] bg-[#FDEEEF] px-6 py-10 text-center dark:border-rose-900/50 dark:bg-rose-950/25"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#B4232A] shadow-sm dark:bg-rose-900/40 dark:text-rose-200">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#263746] dark:text-[#EAF5FC]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#52657A] dark:text-[#B5CDE0]">
        {message || 'An unexpected error occurred while communicating with the server.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E6FA8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#17466B] active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </button>
      )}
    </motion.div>
  );
}

export function NoAccessState({ title = 'No Access (403 Forbidden)', message, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[#F4D5A1] bg-[#FEF6E8] px-6 py-12 text-center dark:border-amber-800/50 dark:bg-amber-950/25"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#945D0D] shadow-sm dark:bg-amber-900/40 dark:text-amber-200">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#263746] dark:text-[#EAF5FC]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#52657A] dark:text-[#B5CDE0]">
        {message || 'Your current role does not have permission to view this restricted section.'}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#B4D8F2] bg-white px-6 py-12 text-center dark:border-[#1F496B] dark:bg-[#122436]"
    >
      {Icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF5FC] text-[#17466B] dark:bg-[#17466B]/50 dark:text-[#D9EEFC]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-display text-base font-semibold text-[#263746] dark:text-[#EAF5FC]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm text-[#52657A] dark:text-[#B5CDE0]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

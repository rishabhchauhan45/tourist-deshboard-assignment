import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function Tooltip({ label, children, side = 'right' }) {
  const [open, setOpen] = useState(false);
  if (!label) return children;

  const posClass =
    side === 'right'
      ? 'left-full top-1/2 ml-2.5 -translate-y-1/2'
      : side === 'top'
      ? 'bottom-full left-1/2 mb-2 -translate-x-1/2'
      : 'top-full left-1/2 mt-2 -translate-x-1/2';

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white shadow-card dark:bg-[#1E2B45] ${posClass}`}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

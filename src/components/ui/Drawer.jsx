import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function Drawer({ open, onClose, title, subtitle, children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevActive = document.activeElement;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    const timer = setTimeout(() => {
      panelRef.current?.focus();
    }, 20);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
      if (prevActive && typeof prevActive.focus === 'function') {
        prevActive.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-heading"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B1220]/45 backdrop-blur-sm"
          />

          <motion.aside
            ref={panelRef}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E6ECF5] bg-white/95 shadow-modal backdrop-blur-md outline-none dark:border-[#1E2B45] dark:bg-[#121B2E]/95"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6ECF5] px-5 py-4 dark:border-[#1E2B45]">
              <div className="min-w-0">
                <h2 id="drawer-heading" className="truncate font-display text-base font-semibold text-[#0F172A] dark:text-white">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 truncate text-xs text-[#52627A] dark:text-[#CBD5E1]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="rounded-xl p-1.5 text-[#52627A] transition hover:bg-[#F3F5FA] hover:text-[#0F172A] active:scale-95 dark:text-[#CBD5E1] dark:hover:bg-[#1E2B45]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

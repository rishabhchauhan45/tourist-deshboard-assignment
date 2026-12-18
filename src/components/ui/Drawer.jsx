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
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/70 bg-white/95 shadow-modal backdrop-blur-md outline-none dark:border-white/10 dark:bg-[#111C2E]/95"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DCEAF4] px-5 py-4 dark:border-[#1E2F4A]">
              <div className="min-w-0">
                <h2 id="drawer-heading" className="truncate font-display text-base font-semibold text-[#263746] dark:text-white">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 truncate text-xs text-[#52657A] dark:text-[#B5CDE0]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="rounded-lg p-1.5 text-[#52657A] transition hover:bg-[#EAF5FC] hover:text-[#263746] active:scale-95 dark:text-[#B5CDE0] dark:hover:bg-[#1E2F4A]"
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

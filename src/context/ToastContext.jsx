import { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, type = 'info', duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type, duration }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        role="region"
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2.5"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon =
              t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
            const iconColor =
              t.type === 'success'
                ? 'text-[#177356] bg-[#EBF7F3] dark:bg-emerald-950/60 dark:text-emerald-300'
                : t.type === 'error'
                ? 'text-[#B4232A] bg-[#FDEEEF] dark:bg-rose-950/60 dark:text-rose-300'
                : 'text-[#17466B] bg-[#D9EEFC] dark:bg-[#17466B]/70 dark:text-[#D9EEFC]';
            const barColor =
              t.type === 'success'
                ? 'bg-[#249B76]'
                : t.type === 'error'
                ? 'bg-[#E45C62]'
                : 'bg-[#328BCB]';

            return (
              <motion.div
                key={t.id}
                layout
                drag="x"
                dragConstraints={{ left: 0, right: 160 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 80) dismissToast(t.id);
                }}
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="pointer-events-auto relative overflow-hidden rounded-xl border border-white/70 bg-white/95 p-3.5 shadow-modal backdrop-blur-md dark:border-white/10 dark:bg-[#111C2E]/95"
              >
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 rounded-lg p-1.5 ${iconColor}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    {t.title && (
                      <p className="text-xs font-semibold text-[#263746] dark:text-white">
                        {t.title}
                      </p>
                    )}
                    {t.message && (
                      <p className="mt-0.5 text-xs text-[#52657A] dark:text-[#B5CDE0]">
                        {t.message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(t.id)}
                    aria-label="Dismiss toast"
                    className="rounded-md p-1 text-[#52657A] transition hover:bg-[#EAF5FC] hover:text-[#263746] dark:text-[#B5CDE0] dark:hover:bg-[#1E2F4A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {t.duration > 0 && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: t.duration / 1000, ease: 'linear' }}
                    className={`absolute bottom-0 left-0 right-0 h-0.5 origin-left ${barColor}`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

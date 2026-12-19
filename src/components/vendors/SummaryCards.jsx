import { motion } from 'framer-motion';
import { Compass, CheckCircle2, Clock, ShieldBan, AlertTriangle } from 'lucide-react';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { Sparkline } from '../ui/Sparkline';

const CARD_DEFS = [
  {
    key: 'all',
    label: 'All Vendors',
    hint: 'Full partner directory',
    delta: '+4.2% MoM',
    icon: Compass,
    activeRing: 'border-[#3B5BDB] ring-2 ring-[#3B5BDB]/25 dark:border-[#3B5BDB]',
    activeTint: 'bg-[#EEF2FF]/75 dark:bg-[#3B5BDB]/20',
    iconBg: 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]',
    sparkColor: '#3B5BDB',
    points: [18, 21, 20, 24, 26, 27, 28],
  },
  {
    key: 'active',
    label: 'Active Vendors',
    hint: 'Live & accepting bookings',
    delta: '71% share',
    icon: CheckCircle2,
    activeRing: 'border-[#249B76] ring-2 ring-[#249B76]/30 dark:border-emerald-400',
    activeTint: 'bg-[#EBF7F3]/95 dark:bg-[#177356]/25',
    iconBg: 'bg-[#EBF7F3] text-[#177356] dark:bg-[#177356]/30 dark:text-emerald-200',
    sparkColor: '#249B76',
    points: [14, 15, 16, 17, 18, 19, 20],
  },
  {
    key: 'waiting',
    label: 'Waiting Approval',
    hint: 'Pending onboarding review',
    delta: 'SLA < 48h',
    icon: Clock,
    activeRing: 'border-[#E6A23C] ring-2 ring-[#E6A23C]/30 dark:border-amber-400',
    activeTint: 'bg-[#FEF6E8]/95 dark:bg-amber-950/35',
    iconBg: 'bg-[#FEF6E8] text-[#945D0D] dark:bg-amber-900/40 dark:text-amber-200',
    sparkColor: '#E6A23C',
    points: [2, 3, 2, 4, 5, 4, 5],
  },
  {
    key: 'blocked',
    label: 'Suspended / Banned',
    hint: 'Restricted accounts',
    delta: 'Audit watch',
    icon: ShieldBan,
    activeRing: 'border-[#E45C62] ring-2 ring-[#E45C62]/30 dark:border-rose-400',
    activeTint: 'bg-[#FDEEEF]/95 dark:bg-rose-950/35',
    iconBg: 'bg-[#FDEEEF] text-[#B4232A] dark:bg-rose-900/40 dark:text-rose-200',
    sparkColor: '#E45C62',
    points: [3, 4, 3, 4, 4, 3, 4],
  },
  {
    key: 'problems',
    label: 'Payout Problems',
    hint: 'Failed / paused settlements',
    delta: 'Action needed',
    icon: AlertTriangle,
    activeRing: 'border-[#E45C62] ring-2 ring-[#E45C62]/30 dark:border-rose-400',
    activeTint: 'bg-[#FDEEEF]/95 dark:bg-rose-950/35',
    iconBg: 'bg-[#FDEEEF] text-[#B4232A] dark:bg-rose-900/40 dark:text-rose-200',
    sparkColor: '#E45C62',
    points: [2, 2, 3, 4, 3, 4, 4],
  },
];

export function SummaryCards({ counts, activeStatus, onSelectStatus, loading }) {
  return (
    <div
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5"
      role="group"
      aria-label="Vendor summary filters"
    >
      {CARD_DEFS.map((card, index) => {
        const Icon = card.icon;
        const value = counts ? counts[card.key] ?? 0 : 0;
        const isActive = (activeStatus || 'all') === card.key;

        return (
          <motion.button
            key={card.key}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28, delay: index * 0.025 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectStatus(card.key)}
            aria-pressed={isActive}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left shadow-card backdrop-blur-sm transition-shadow duration-200 hover:shadow-card-hover ${
              isActive
                ? card.activeTint
                : 'border-[#E6ECF5] bg-white hover:border-[#C5D2E8] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:hover:border-[#3B5BDB]/50'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="vendor-summary-active-ring"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className={`pointer-events-none absolute inset-0 rounded-2xl border ${card.activeRing}`}
              />
            )}

            <div className="relative z-10 flex w-full items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#52627A] dark:text-[#CBD5E1]">
                {card.label}
              </span>
              <span className={`rounded-xl p-1.5 transition-transform duration-200 group-hover:scale-110 ${card.iconBg}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>

            <div className="relative z-10 mt-2.5 flex items-end justify-between gap-2">
              <div>
                <div className="font-mono text-2xl font-bold tracking-tight tabular-nums text-[#0F172A] dark:text-white">
                  {loading && !counts ? '—' : <AnimatedCounter value={value} />}
                </div>
                <span className="mt-1 inline-block rounded-full bg-[#F3F5FA] px-2 py-0.5 text-[10px] font-semibold text-[#3B5BDB] ring-1 ring-[#E6ECF5] dark:bg-[#1E2B45] dark:text-[#C7D2FE] dark:ring-[#1E2B45]">
                  {card.delta}
                </span>
              </div>
              <div className="shrink-0 pb-0.5">
                <Sparkline points={card.points} stroke={card.sparkColor} height={26} />
              </div>
            </div>

            <p className="relative z-10 mt-2.5 border-t border-[#E6ECF5] pt-2 text-[11px] text-[#52627A] dark:border-[#1E2B45] dark:text-[#94A3B8]">
              {card.hint}
            </p>
          </motion.button>
        );
      })}
    </div>
  );
}

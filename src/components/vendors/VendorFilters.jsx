import { AnimatePresence, motion } from 'framer-motion';
import { Download, Search, RotateCcw, Loader2, X } from 'lucide-react';

const STATUS_LABELS = {
  active: 'Active',
  waiting: 'Waiting Approval',
  blocked: 'Suspended / Banned',
  problems: 'Payout Problems',
};

const TREK_LABELS = {
  has_treks: 'Has Published Treks',
  no_treks: 'No Treks Yet',
};

const SORT_LABELS = {
  oldest: 'Oldest Joined',
  most_bookings: 'Most Bookings',
  most_sales: 'Most Sales',
  name_asc: 'Name A–Z',
};

export function VendorFilters({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  hasTreks,
  onHasTreksChange,
  sort,
  onSortChange,
  showTest,
  onShowTestChange,
  onResetFilters,
  onExportCsv,
  exportState,
  totalFiltered,
}) {
  const chips = [];
  if (searchInput.trim()) {
    chips.push({
      key: 'search',
      label: `Search: "${searchInput.trim()}"`,
      onRemove: () => onSearchChange(''),
    });
  }
  if (status && status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${STATUS_LABELS[status] || status}`,
      onRemove: () => onStatusChange('all'),
    });
  }
  if (hasTreks && hasTreks !== 'all') {
    chips.push({
      key: 'has_treks',
      label: `Treks: ${TREK_LABELS[hasTreks] || hasTreks}`,
      onRemove: () => onHasTreksChange('all'),
    });
  }
  if (sort && sort !== 'newest') {
    chips.push({
      key: 'sort',
      label: `Sort: ${SORT_LABELS[sort] || sort}`,
      onRemove: () => onSortChange('newest'),
    });
  }
  if (showTest) {
    chips.push({
      key: 'show_test',
      label: 'Test Accounts: Included',
      onRemove: () => onShowTestChange(false),
    });
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#E6ECF5] bg-white p-4 shadow-card dark:border-[#1E2B45] dark:bg-[#121B2E]">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <label htmlFor="vendor-search-input" className="sr-only">
                Search vendors by business name, VIN, phone, or email
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
              <input
                id="vendor-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search name, VIN, phone, email..."
                className="w-full rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#52627A] transition focus:border-[#3B5BDB] focus:bg-white focus:outline-none dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA] dark:placeholder:text-[#94A3B8]"
              />
            </div>

            <div>
              <label htmlFor="vendor-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="vendor-status-filter"
                value={status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="w-full rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-3 py-2 text-sm text-[#0F172A] transition focus:border-[#3B5BDB] focus:bg-white focus:outline-none dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
              >
                <option value="all">Status: All Vendors</option>
                <option value="active">Status: Active</option>
                <option value="waiting">Status: Waiting Approval</option>
                <option value="blocked">Status: Suspended / Banned</option>
                <option value="problems">Status: Payout Problems</option>
              </select>
            </div>

            <div>
              <label htmlFor="vendor-treks-filter" className="sr-only">
                Filter by trek availability
              </label>
              <select
                id="vendor-treks-filter"
                value={hasTreks}
                onChange={(e) => onHasTreksChange(e.target.value)}
                className="w-full rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-3 py-2 text-sm text-[#0F172A] transition focus:border-[#3B5BDB] focus:bg-white focus:outline-none dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
              >
                <option value="all">Treks: Any Availability</option>
                <option value="has_treks">Treks: Has Published Treks</option>
                <option value="no_treks">Treks: No Treks Yet</option>
              </select>
            </div>

            <div>
              <label htmlFor="vendor-sort-select" className="sr-only">
                Sort vendors
              </label>
              <select
                id="vendor-sort-select"
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                className="w-full rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-3 py-2 text-sm text-[#0F172A] transition focus:border-[#3B5BDB] focus:bg-white focus:outline-none dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]"
              >
                <option value="newest">Sort: Newest Joined</option>
                <option value="oldest">Sort: Oldest Joined</option>
                <option value="most_bookings">Sort: Most Bookings</option>
                <option value="most_sales">Sort: Most Sales</option>
                <option value="name_asc">Sort: Name A–Z</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] px-3 py-2 text-xs font-medium text-[#0F172A] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#EAF0FA]">
              <input
                type="checkbox"
                role="switch"
                aria-checked={showTest}
                checked={showTest}
                onChange={(e) => onShowTestChange(e.target.checked)}
                className="sr-only"
              />
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  showTest ? 'bg-[#3B5BDB]' : 'bg-[#CBD5E1] dark:bg-[#1E2B45]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    showTest ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </span>
              <span>Show Test Accounts</span>
            </label>

            {chips.length > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECF5] px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F3F5FA] dark:border-[#1E2B45] dark:text-[#EAF0FA] dark:hover:bg-[#1E2B45]/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onExportCsv}
              disabled={exportState.exporting || totalFiltered === 0}
              className="btn-alpine-primary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold tabular-nums text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exportState.exporting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Exporting {exportState.progress}%
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Export CSV ({Math.min(5000, totalFiltered || 0)})
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Animated Active Removable Filter Chips */}
      <AnimatePresence>
        {chips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="flex flex-wrap items-center gap-2 px-1"
            aria-label="Active filters"
          >
            <span className="text-xs font-medium text-[#52627A] dark:text-[#94A3B8]">
              Active filters:
            </span>
            <AnimatePresence>
              {chips.map((chip) => (
                <motion.button
                  key={chip.key}
                  layout
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  onClick={chip.onRemove}
                  aria-label={`Remove ${chip.label} filter`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#DBE4FF] dark:border-[#3B5BDB]/50 dark:bg-[#3B5BDB]/25 dark:text-[#C7D2FE]"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" />
                </motion.button>
              ))}
            </AnimatePresence>
            <button
              type="button"
              onClick={onResetFilters}
              className="ml-1 text-xs font-semibold text-[#3B5BDB] underline-offset-2 hover:underline dark:text-[#C7D2FE]"
            >
              Clear all
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

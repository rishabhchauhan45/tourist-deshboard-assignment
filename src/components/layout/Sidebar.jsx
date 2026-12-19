import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Compass,
  CalendarCheck2,
  Wallet,
  FileBarChart2,
  LifeBuoy,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Mountain,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ROLE_META } from '../../utils/permissions';
import { Tooltip } from '../ui/Tooltip';

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/vendors', label: 'Vendor Management', icon: Compass },
  { to: '/bookings', label: 'Bookings', icon: CalendarCheck2 },
  { to: '/finance', label: 'Finance', icon: Wallet },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/support', label: 'Support', icon: LifeBuoy, showBadge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, role, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const roleMeta = ROLE_META[role];

  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white/95 text-[#0F172A] backdrop-blur-md select-none dark:bg-[#0E1628]/95 dark:text-[#EAF0FA]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[#E6ECF5] px-4 dark:border-[#1E2B45]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="btn-alpine-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white">
            <Mountain className="h-5 w-5" />
          </div>
          {(!collapsed || isMobile) && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="min-w-0"
            >
              <div className="font-display truncate text-base font-bold tracking-tight text-[#0F172A] dark:text-white">
                Aorbo Treks
              </div>
              <div className="truncate text-[11px] font-medium text-[#52627A] dark:text-[#94A3B8]">
                Vendor Ops
              </div>
            </motion.div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#52627A] transition hover:bg-[#F3F5FA] hover:text-[#0F172A] active:scale-95 dark:text-[#94A3B8] dark:hover:bg-[#1E2B45]"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <Tooltip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="right">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-lg p-1.5 text-[#52627A] transition hover:bg-[#F3F5FA] hover:text-[#0F172A] active:scale-95 dark:text-[#94A3B8] dark:hover:bg-[#1E2B45] lg:inline-flex"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </Tooltip>
        )}
      </div>

      {/* Navigation links */}
      <nav aria-label="Main Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon, showBadge }) => {
          const linkNode = (
            <NavLink
              key={to}
              to={to}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-[#475569] hover:bg-[#F3F5FA] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#17223B] dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={isMobile ? 'sidebar-pill-mobile' : 'sidebar-pill-desktop'}
                      className="btn-alpine-primary absolute inset-0 rounded-xl"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex min-w-0 items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-white' : 'text-[#52627A] group-hover:text-[#3B5BDB] dark:text-[#94A3B8]'
                      }`}
                    />
                    {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
                  </span>
                  {showBadge && unreadCount > 0 && (!collapsed || isMobile) && (
                    <span
                      className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EEF2FF] text-[#3B5BDB] dark:bg-[#1E2B45] dark:text-[#DBE4FF]'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );

          return collapsed && !isMobile ? (
            <Tooltip key={to} label={label} side="right">
              {linkNode}
            </Tooltip>
          ) : (
            linkNode
          );
        })}
      </nav>

      {/* Bottom Ops Promo Card + Compact Admin/Role Footer */}
      <div className="space-y-3 border-t border-[#E6ECF5] p-3 dark:border-[#1E2B45]">
        {(!collapsed || isMobile) && (
          <div className="relative overflow-hidden rounded-2xl border border-[#E6ECF5] bg-gradient-to-br from-[#F4F6FF] via-[#EEF2FF] to-[#E6ECFF] p-3.5 dark:border-[#1E2B45] dark:from-[#152038] dark:to-[#1B2A4A]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#91A7FF]">
              <Sparkles className="h-3.5 w-3.5" />
              Partner Ops Queue
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              Inspect pending KYC reviews and verify Himalayan trail permits.
            </p>
            <Link
              to="/vendors?status=waiting"
              onClick={() => isMobile && setMobileOpen(false)}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1E293B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0F172A] dark:bg-[#3B5BDB] dark:hover:bg-[#2F4BC4]"
            >
              Review Queue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div
          className={`flex items-center gap-2.5 rounded-2xl border border-[#E6ECF5] bg-[#F8FAFC] p-2.5 dark:border-[#1E2B45] dark:bg-[#121B2E] ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <div className="btn-alpine-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
            {user.avatarInitials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                {user.name}
              </div>
              <span
                className={`mt-0.5 inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${roleMeta.badgeClass}`}
              >
                {role}
              </span>
            </div>
          )}
          {(!collapsed || isMobile) && (
            <Tooltip label="Sign out" side="top">
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="rounded-lg p-1.5 text-[#52627A] transition hover:bg-[#EEF2FF] hover:text-[#3B5BDB] dark:text-[#94A3B8] dark:hover:bg-[#1E2B45] dark:hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-[#E6ECF5] bg-white transition-all duration-300 dark:border-[#1E2B45] dark:bg-[#0E1628] lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0B1220]/50 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="relative z-10 h-full w-72 max-w-[85vw] shadow-modal"
            >
              {navContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

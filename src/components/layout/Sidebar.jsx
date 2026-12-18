import { NavLink } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_META } from '../../utils/permissions';
import { Tooltip } from '../ui/Tooltip';

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/vendors', label: 'Vendor Management', icon: Compass },
  { to: '/bookings', label: 'Bookings', icon: CalendarCheck2 },
  { to: '/finance', label: 'Finance', icon: Wallet },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/support', label: 'Support', icon: LifeBuoy },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, role, logout } = useAuth();
  const roleMeta = ROLE_META[role];

  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#E1F0FA]/90 text-[#263746] backdrop-blur-md select-none dark:bg-[#0F1929]/95 dark:text-[#EAF5FC]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[#C9E1F3]/80 px-4 dark:border-[#1E2F4A]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="btn-alpine-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white">
            <Mountain className="h-5 w-5 text-[#D9EEFC]" />
          </div>
          {(!collapsed || isMobile) && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="min-w-0"
            >
              <div className="font-display truncate text-base font-bold tracking-tight text-[#17466B] dark:text-white">
                AORBO TREKS
              </div>
              <div className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52657A] dark:text-[#9EC6E6]">
                Partner Console
              </div>
            </motion.div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#52657A] transition hover:bg-[#D9EEFC] hover:text-[#17466B] active:scale-95 dark:text-[#B5CDE0] dark:hover:bg-[#1E2F4A]"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <Tooltip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="right">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-lg p-1.5 text-[#52657A] transition hover:bg-[#D9EEFC] hover:text-[#17466B] active:scale-95 dark:text-[#B5CDE0] dark:hover:bg-[#1E2F4A] lg:inline-flex"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </Tooltip>
        )}
      </div>

      {/* Navigation links */}
      <nav aria-label="Main Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const linkNode = (
            <NavLink
              key={to}
              to={to}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white/95 text-[#17466B] font-semibold shadow-card ring-1 ring-white/80 dark:bg-[#172842] dark:text-white dark:ring-white/10'
                    : 'text-[#395066] hover:bg-white/55 hover:text-[#17466B] dark:text-[#B5CDE0] dark:hover:bg-[#172842]/55 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={isMobile ? 'sidebar-pill-mobile' : 'sidebar-pill-desktop'}
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-gradient-to-b from-[#328BCB] to-[#1E6FA8] shadow-[0_0_10px_rgba(50,139,203,0.45)]"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive
                        ? 'text-[#328BCB] dark:text-[#60B4EE]'
                        : 'text-[#52657A] group-hover:text-[#17466B] dark:text-[#9EC6E6]'
                    }`}
                  />
                  {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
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

      {/* Bottom user profile & role */}
      <div className="border-t border-[#C9E1F3]/80 p-3 dark:border-[#1E2F4A]">
        <div
          className={`flex items-center gap-3 rounded-xl border border-white/70 bg-white/85 p-2.5 shadow-sm dark:border-white/10 dark:bg-[#111C2E] ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <div className="btn-alpine-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
            {user.avatarInitials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[#263746] dark:text-white">
                {user.name}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${roleMeta.badgeClass}`}
                >
                  {role}
                </span>
              </div>
            </div>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={logout}
          title="Logout"
          className={`mt-2 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#395066] transition hover:bg-white/70 hover:text-[#17466B] dark:text-[#B5CDE0] dark:hover:bg-[#1E2F4A]/60 dark:hover:text-white ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign out</span>}
        </motion.button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-[#DCEAF4] bg-[#E1F0FA] transition-all duration-300 dark:border-[#1E2F4A] dark:bg-[#0F1929] lg:block ${
          collapsed ? 'w-[74px]' : 'w-64'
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

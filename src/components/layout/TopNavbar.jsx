import { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  AlertCircle,
  Clock,
  CheckCheck,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { ROLES, ROLE_META } from '../../utils/permissions';
import { searchVendorSuggestions } from '../../services/vendorService';
import { StatusBadge } from '../ui/StatusBadge';

const ROUTE_LABELS = {
  '/overview': 'Overview',
  '/vendors': 'Vendor Management',
  '/bookings': 'Bookings',
  '/finance': 'Finance',
  '/reports': 'Reports',
  '/support': 'Support',
  '/settings': 'Settings',
};

export function TopNavbar({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, role, switchRole, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { showToast } = useToast();

  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const suggestions = useMemo(() => searchVendorSuggestions(globalQuery), [globalQuery]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
    };
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currentPathLabel = ROUTE_LABELS[location.pathname] || 'Console';
  const activeVendorId = location.pathname === '/vendors' ? searchParams.get('id') : null;

  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalQuery.trim();
    setSearchFocused(false);
    if (!q) {
      navigate('/vendors');
      return;
    }
    navigate(`/vendors?search=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6ECF5] bg-white/85 backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#0B1220]/85">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-7">
        {/* Left: Mobile drawer + Breadcrumbs */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex rounded-xl border border-[#E6ECF5] bg-[#F3F5FA] p-2 text-[#0F172A] transition hover:bg-[#EEF2FF] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#EAF0FA] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <Link
              to="/overview"
              className="hidden font-medium text-[#52627A] transition hover:text-[#3B5BDB] dark:text-[#94A3B8] dark:hover:text-white sm:inline"
            >
              Aorbo Treks
            </Link>
            <ChevronRight className="hidden h-4 w-4 shrink-0 text-[#94A3B8] sm:inline" />
            <Link
              to={location.pathname}
              className={`truncate font-semibold ${
                activeVendorId
                  ? 'text-[#52627A] hover:text-[#3B5BDB] dark:text-[#94A3B8] dark:hover:text-white'
                  : 'text-[#0F172A] dark:text-white'
              }`}
            >
              {currentPathLabel}
            </Link>
            {activeVendorId && (
              <>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                <span className="truncate font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#91A7FF]">
                  VIN-AT-{activeVendorId}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Center/Right: Pill Search + Utilities */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div ref={searchRef} className="relative hidden md:block">
            <form onSubmit={handleGlobalSearchSubmit} className="relative">
              <label htmlFor="global-admin-search" className="sr-only">
                Global vendor search
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
              <input
                ref={searchInputRef}
                id="global-admin-search"
                type="search"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search partners, VIN, cities..."
                className="w-64 rounded-full border border-[#E6ECF5] bg-[#F3F5FA] py-1.5 pl-9 pr-14 text-sm text-[#0F172A] placeholder:text-[#52627A] transition-all duration-200 focus:w-80 focus:border-[#3B5BDB] focus:bg-white focus:outline-none dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-white dark:placeholder:text-[#94A3B8]"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full border border-[#DCE3EE] bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#52627A] dark:border-[#1E2B45] dark:bg-[#0B1220] dark:text-[#94A3B8]">
                ⌘K
              </kbd>
            </form>

            <AnimatePresence>
              {searchFocused && globalQuery.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E6ECF5] bg-white/95 p-2 shadow-modal backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#121B2E]/95"
                >
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                    Partner Suggestions
                  </div>
                  {suggestions.length === 0 ? (
                    <p className="px-2 py-3 text-xs text-[#52627A] dark:text-[#94A3B8]">
                      No partners match &ldquo;{globalQuery}&rdquo;. Press Enter to search all.
                    </p>
                  ) : (
                    <div className="mt-1 space-y-1">
                      {suggestions.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            setGlobalQuery('');
                            navigate(`/vendors?id=${v.id}`);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-[#F3F5FA] dark:hover:bg-[#1E2B45]/60"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                              {v.businessName}
                            </p>
                            <p className="truncate text-[11px] text-[#52627A] dark:text-[#94A3B8]">
                              <span className="font-mono">{v.vin}</span> · {v.city}
                            </p>
                          </div>
                          <StatusBadge status={v.status} />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleGlobalSearchSubmit}
                        className="mt-1 flex w-full items-center justify-between rounded-xl border-t border-[#E6ECF5] px-2.5 py-2 text-xs font-semibold text-[#3B5BDB] hover:bg-[#F3F5FA] dark:border-[#1E2B45] dark:text-[#91A7FF]"
                      >
                        <span>View all results for &ldquo;{globalQuery}&rdquo;</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6ECF5] bg-[#F3F5FA] text-[#0F172A] transition hover:border-[#3B5BDB]/40 hover:bg-[#EEF2FF] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#EAF0FA]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              aria-label={`Open notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6ECF5] bg-[#F3F5FA] text-[#0F172A] transition hover:border-[#3B5BDB]/40 hover:bg-[#EEF2FF] dark:border-[#1E2B45] dark:bg-[#121B2E] dark:text-[#EAF0FA]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 font-mono text-[10px] font-bold tabular-nums text-white">
                  {unreadCount}
                </span>
              )}
            </motion.button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E6ECF5] bg-white/95 p-3 shadow-modal backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#121B2E]/95"
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                      Ops Alerts ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllAsRead();
                          showToast({
                            title: 'Notifications cleared',
                            message: 'All alerts marked as read.',
                            type: 'success',
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#91A7FF]"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        to={n.link}
                        onClick={() => {
                          markAsRead(n.id);
                          setNotifOpen(false);
                        }}
                        className={`flex items-start gap-2.5 rounded-xl p-2 transition hover:bg-[#F3F5FA] dark:hover:bg-[#1E2B45]/60 ${
                          !n.read ? 'bg-[#EEF2FF]/70 dark:bg-[#172542]' : ''
                        }`}
                      >
                        <span
                          className={`mt-0.5 rounded-lg p-1.5 ${
                            n.type === 'danger'
                              ? 'bg-[#FEF2F2] text-[#B91C1C]'
                              : n.type === 'warning'
                              ? 'bg-[#FFFBEB] text-[#B45309]'
                              : 'bg-[#EEF2FF] text-[#3B5BDB]'
                          }`}
                        >
                          {n.type === 'danger' ? (
                            <AlertCircle className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-[#0F172A] dark:text-white">
                              {n.title}
                            </p>
                            <span className="shrink-0 text-[10px] text-[#52627A] dark:text-[#94A3B8]">
                              {n.time}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#52627A] dark:text-[#CBD5E1]">
                            {n.detail}
                          </p>
                        </div>
                        {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#3B5BDB]" />}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile & Role Switcher Chip */}
          <div className="relative" ref={profileRef}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
              aria-label="Open profile and role menu"
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-full border border-[#E6ECF5] bg-[#F3F5FA] py-1 pl-1.5 pr-3 transition hover:border-[#3B5BDB]/40 dark:border-[#1E2B45] dark:bg-[#121B2E]"
            >
              <span className="btn-alpine-primary flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white">
                {user.avatarInitials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-semibold leading-tight text-[#0F172A] dark:text-white">
                  {user.name}
                </span>
                <span className="block text-[10px] font-medium text-[#52627A] dark:text-[#94A3B8]">
                  {role}
                </span>
              </span>
            </motion.button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#E6ECF5] bg-white/95 p-3 shadow-modal backdrop-blur-md dark:border-[#1E2B45] dark:bg-[#121B2E]/95"
                >
                  <div className="border-b border-[#E6ECF5] pb-2.5 dark:border-[#1E2B45]">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{user.name}</p>
                    <p className="text-xs text-[#52627A] dark:text-[#94A3B8]">{user.email}</p>
                  </div>

                  <div className="py-2.5">
                    <p className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-[#52627A] dark:text-[#94A3B8]">
                      <Shield className="h-3 w-3" /> Switch Active Role
                    </p>
                    <div className="space-y-1">
                      {Object.values(ROLES).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            switchRole(r);
                            setProfileOpen(false);
                            showToast({
                              title: `Switched to ${ROLE_META[r].label}`,
                              message: ROLE_META[r].description,
                              type: 'info',
                            });
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition ${
                            role === r
                              ? 'bg-[#EEF2FF] font-semibold text-[#3B5BDB] dark:bg-[#3B5BDB] dark:text-white'
                              : 'text-[#0F172A] hover:bg-[#F3F5FA] dark:text-[#CBD5E1] dark:hover:bg-[#1E2B45]'
                          }`}
                        >
                          <span>{ROLE_META[r].label}</span>
                          {role === r && <span className="h-2 w-2 rounded-full bg-[#3B5BDB] dark:bg-white" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#E6ECF5] pt-2 dark:border-[#1E2B45]">
                    <Link
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F3F5FA] dark:text-[#CBD5E1] dark:hover:bg-[#1E2B45]"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Role & API Settings
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] transition hover:bg-[#FEF2F2] dark:text-rose-300 dark:hover:bg-rose-950/30"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}

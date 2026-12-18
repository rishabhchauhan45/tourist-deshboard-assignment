import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';

const STORAGE_NOTIF_KEY = 'aorbo_notifications_v1';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Payout Hold — VIN-AT-902',
    detail: 'Sahyadri Ridge Trekkers NEFT return R03 requires bank verification.',
    time: '12m ago',
    type: 'danger',
    read: false,
    link: '/vendors?id=902&tab=money&week=2026-10-26',
  },
  {
    id: 'n2',
    title: 'Suspension Ended — VIN-AT-103',
    detail: 'Zanskar Alpine Collective suspension period has elapsed.',
    time: '1h ago',
    type: 'warning',
    read: false,
    link: '/vendors?id=103',
  },
  {
    id: 'n3',
    title: '5 Partners Waiting Approval',
    detail: 'Sikkim, Munnar, and Tawang partners awaiting KYC verification.',
    time: '3h ago',
    type: 'info',
    read: false,
    link: '/vendors?status=waiting',
  },
  {
    id: 'n4',
    title: 'Weekly IST Settlement Ready',
    detail: 'Monday–Sunday payout batch reconciled for active Himachal partners.',
    time: '5h ago',
    type: 'info',
    read: true,
    link: '/finance',
  },
];

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTIF_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIF_KEY, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const resetNotifications = useCallback(() => {
    setNotifications(INITIAL_NOTIFICATIONS);
  }, []);

  const value = useMemo(
    () => ({ notifications, unreadCount, markAsRead, markAllAsRead, resetNotifications }),
    [notifications, unreadCount, markAsRead, markAllAsRead, resetNotifications]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}

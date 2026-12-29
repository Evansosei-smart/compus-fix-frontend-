import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { REVIEW_KEYS, SYNC_EVENT_NAME } from '../services/reviewSync';
import type { AppNotification, UserRole } from '../types/campusfix';
import { useAuth } from './AuthContext';

const STORAGE_KEY_NOTIFICATIONS = REVIEW_KEYS.notifications;

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-stu-1',
    audience: 'student',
    title: 'Report CF-1038 is in progress',
    message: 'Work has started on the flickering light in Building B, Level 2.',
    linkTo: '/reports/rep-cf-1038',
    createdAt: 'Yesterday',
    read: false,
  },
  {
    id: 'notif-stu-2',
    audience: 'student',
    title: 'Report CF-1035 assigned',
    message: 'A maintenance team member has been assigned to your Library chair report.',
    linkTo: '/reports/rep-cf-1035',
    createdAt: '2 days ago',
    read: false,
  },
  {
    id: 'notif-stu-3',
    audience: 'student',
    title: 'Report CF-1021 resolved',
    message: 'The entrance door lock in Building C was replaced and tested.',
    linkTo: '/reports/rep-cf-1021',
    createdAt: 'Last week',
    read: true,
  },
  {
    id: 'notif-stf-1',
    audience: 'staff',
    title: 'New assignment: CF-1042',
    message: 'Leaking tap in restroom at Building A, Ground floor requires attention.',
    linkTo: '/staff/assigned',
    createdAt: 'Today',
    read: false,
  },
  {
    id: 'notif-stf-2',
    audience: 'staff',
    title: 'Priority reminder: CF-1038',
    message: 'Update progress notes for the flickering corridor light in Building B.',
    linkTo: '/staff/assigned',
    createdAt: 'Yesterday',
    read: true,
  },
  {
    id: 'notif-adm-1',
    audience: 'admin',
    title: 'Unassigned high-priority report',
    message: 'CF-1048 (Loose stair handrail, Building B) is waiting for assignment.',
    linkTo: '/admin/reports',
    createdAt: 'Today',
    read: false,
  },
  {
    id: 'notif-adm-2',
    audience: 'admin',
    title: 'Weekly overview ready',
    message: 'Review open maintenance queues and resolution rates in Overview.',
    linkTo: '/admin/overview',
    createdAt: 'Yesterday',
    read: false,
  },
];

function loadNotifications(): AppNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(SEED_NOTIFICATIONS));
      return SEED_NOTIFICATIONS;
    }
    const parsed = JSON.parse(raw) as AppNotification[];
    return Array.isArray(parsed) ? parsed : SEED_NOTIFICATIONS;
  } catch {
    return SEED_NOTIFICATIONS;
  }
}

function saveNotifications(items: AppNotification[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

interface PushNotificationInput {
  audience: UserRole;
  userId?: string;
  title: string;
  message: string;
  linkTo: string;
}

interface NotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  pushNotification: (input: PushNotificationInput) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | undefined>(undefined);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [allNotifications, setAllNotifications] = useState<AppNotification[]>(() =>
    loadNotifications()
  );

  const persist = useCallback((next: AppNotification[]) => {
    setAllNotifications(next);
    saveNotifications(next);
  }, []);

  useEffect(() => {
    const handleSync = (event: Event) => {
      const detail = (event as CustomEvent<{ source?: string }>).detail;
      if (detail?.source === 'reset') {
        setAllNotifications(loadNotifications());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY_NOTIFICATIONS || event.key === null) {
        setAllNotifications(loadNotifications());
      }
    };
    window.addEventListener(SYNC_EVENT_NAME, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT_NAME, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const visibleNotifications = useMemo(() => {
    if (!user) return [];
    return allNotifications.filter(
      (item) => item.audience === user.role && (!item.userId || item.userId === user.id)
    );
  }, [allNotifications, user]);

  const unreadCount = useMemo(
    () => visibleNotifications.filter((item) => !item.read).length,
    [visibleNotifications]
  );

  const pushNotification = useCallback((input: PushNotificationInput) => {
    const nowLabel = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    const created: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      audience: input.audience,
      userId: input.userId,
      title: input.title,
      message: input.message,
      linkTo: input.linkTo,
      createdAt: `Today, ${nowLabel}`,
      read: false,
    };

    setAllNotifications((prev) => {
      const next = [created, ...prev].slice(0, 80);
      saveNotifications(next);
      return next;
    });
  }, []);

  const markRead = useCallback(
    (id: string) => {
      const next = allNotifications.map((item) =>
        item.id === id ? { ...item, read: true } : item
      );
      persist(next);
    },
    [allNotifications, persist]
  );

  const markAllRead = useCallback(() => {
    if (!user) return;
    const next = allNotifications.map((item) =>
      item.audience === user.role && (!item.userId || item.userId === user.id)
        ? { ...item, read: true }
        : item
    );
    persist(next);
  }, [allNotifications, persist, user]);

  const value = useMemo<NotificationsContextValue>(
    () => ({
      notifications: visibleNotifications,
      unreadCount,
      pushNotification,
      markRead,
      markAllRead,
    }),
    [visibleNotifications, unreadCount, pushNotification, markRead, markAllRead]
  );

  return (
    <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside NotificationsProvider');
  }
  return ctx;
}

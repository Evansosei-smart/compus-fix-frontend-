import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ReportPhoto } from '../types/campusfix';
import type { StaffQueueBuckets, StaffWorkOrder } from '../types/staff';
import {
  acceptWorkOrder,
  declineWorkOrder,
  groupStaffWorkOrders,
  resolveWorkOrder,
  startWorkOrder,
} from '../utils/staff';
import { SAMPLE_STAFF } from '../services/reviewStore';
import {
  REVIEW_KEYS,
  SYNC_EVENT_NAME,
  syncStaffOrderTransition,
} from '../services/reviewSync';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationsContext';

const STORAGE_KEY_STAFF_ORDERS = 'campusfix_review_staff_orders_v1';

export function createSeedStaffWorkOrders(): StaffWorkOrder[] {
  return [
    {
      id: 'wo-cf-1042',
      reference: 'CF-1042',
      category: 'Plumbing',
      title: 'Leaking tap in restroom',
      building: 'Building A',
      roomOrDetail: 'Ground floor',
      description: 'The tap in the restroom keeps dripping and water is pooling on the floor.',
      status: 'Assigned',
      priority: 'High',
      assignmentState: 'awaiting_response',
      assignedLabel: 'Assigned today',
      photos: [],
      resolutionPhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Today' },
        { status: 'Under review', timestamp: 'Today' },
        { status: 'Assigned', timestamp: 'Today' },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
      assignedToUserId: SAMPLE_STAFF.id,
    },
    {
      id: 'wo-cf-1041',
      reference: 'CF-1041',
      category: 'Other',
      title: 'Cracked floor tile in corridor',
      building: 'Building B',
      roomOrDetail: 'Level 1',
      description: 'A floor tile in the corridor is cracked and the edge is sharp.',
      status: 'Assigned',
      priority: 'Medium',
      assignmentState: 'awaiting_response',
      assignedLabel: 'Assigned today',
      photos: [],
      resolutionPhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Today' },
        { status: 'Under review', timestamp: 'Today' },
        { status: 'Assigned', timestamp: 'Today' },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
      assignedToUserId: SAMPLE_STAFF.id,
    },
    {
      id: 'wo-cf-1035',
      reference: 'CF-1035',
      category: 'Furniture',
      title: 'Broken chair in study room',
      building: 'Library',
      roomOrDetail: 'Study room 3',
      description: 'A chair in the study room has a broken leg.',
      status: 'Assigned',
      priority: 'Low',
      assignmentState: 'accepted',
      assignedLabel: 'Assigned yesterday',
      photos: [],
      resolutionPhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: '2 days ago' },
        { status: 'Under review', timestamp: 'Yesterday' },
        { status: 'Assigned', timestamp: 'Yesterday' },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
      assignedToUserId: SAMPLE_STAFF.id,
    },
    {
      id: 'wo-cf-1040',
      reference: 'CF-1040',
      category: 'Lighting',
      title: 'Flickering light in corridor',
      building: 'Building B',
      roomOrDetail: 'Level 2',
      description: 'The corridor light flickers and switches off for a few seconds at a time.',
      status: 'In progress',
      priority: 'High',
      assignmentState: 'in_progress',
      assignedLabel: 'Assigned 2 days ago',
      photos: [],
      resolutionPhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: '3 days ago' },
        { status: 'Under review', timestamp: '2 days ago' },
        { status: 'Assigned', timestamp: '2 days ago' },
        { status: 'In progress', timestamp: 'Yesterday', publicNote: 'Work is in progress.' },
        { status: 'Resolved', timestamp: null },
      ],
      assignedToUserId: SAMPLE_STAFF.id,
    },
    // History (Resolved)
    {
      id: 'wo-hist-1040',
      reference: 'CF-1040',
      category: 'Lighting',
      title: 'Flickering light in corridor',
      building: 'Building B',
      roomOrDetail: 'Level 2',
      description: 'The corridor light flickers and switches off for a few seconds at a time.',
      status: 'Resolved',
      priority: 'High',
      assignmentState: 'resolved',
      assignedLabel: 'Assigned 3 days ago',
      resolvedLabel: 'Resolved today',
      resolutionNote: 'Replaced the faulty lamp and tested the corridor lighting.',
      photos: [],
      resolutionPhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: '3 days ago' },
        { status: 'Under review', timestamp: '2 days ago' },
        { status: 'Assigned', timestamp: '2 days ago' },
        { status: 'In progress', timestamp: 'Yesterday' },
        { status: 'Resolved', timestamp: 'Today', publicNote: 'Replaced the faulty lamp and tested the corridor lighting.' },
      ],
      assignedToUserId: SAMPLE_STAFF.id,
    },
    {
      id: 'wo-hist-1021',
      reference: 'CF-1021',
      category: 'Doors and windows',
      title: 'Entrance door will not lock',
      building: 'Building C',
      roomOrDetail: 'Entrance',
      description: 'The entrance door would not lock after closing.',
      status: 'Resolved',
      priority: 'Medium',
      assignmentState: 'resolved',
      assignedLabel: 'Assigned last week',
      resolvedLabel: 'Resolved last week',
      resolutionNote: 'Replaced the lock cylinder and verified the latch engages cleanly.',
      photos: [],
      resolutionPhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: '10 days ago' },
        { status: 'Under review', timestamp: '9 days ago' },
        { status: 'Assigned', timestamp: '8 days ago' },
        { status: 'In progress', timestamp: '7 days ago' },
        { status: 'Resolved', timestamp: 'Last week', publicNote: 'Replaced the lock cylinder and verified the latch engages cleanly.' },
      ],
      assignedToUserId: SAMPLE_STAFF.id,
    },
  ];
}

function loadStoredOrders(): StaffWorkOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STAFF_ORDERS);
    if (!raw) {
      const seed = createSeedStaffWorkOrders();
      localStorage.setItem(STORAGE_KEY_STAFF_ORDERS, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as StaffWorkOrder[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createSeedStaffWorkOrders();
  } catch {
    return createSeedStaffWorkOrders();
  }
}

function saveStoredOrders(orders: StaffWorkOrder[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_STAFF_ORDERS, JSON.stringify(orders));
  } catch {
    // Ignore storage quota issues gracefully.
  }
}

interface StaffContextValue {
  orders: StaffWorkOrder[];
  buckets: StaffQueueBuckets;
  loading: boolean;
  getOrderById: (id: string) => StaffWorkOrder | undefined;
  acceptJob: (id: string) => void;
  declineJob: (id: string) => void;
  startJob: (id: string) => void;
  resolveJob: (id: string, note: string, photos: ReportPhoto[]) => void;
}

const StaffContext = createContext<StaffContextValue | null>(null);

export function StaffProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pushNotification } = useNotifications();
  const [orders, setOrders] = useState<StaffWorkOrder[]>(() => loadStoredOrders());
  const [loading] = useState(false);

  useEffect(() => {
    saveStoredOrders(orders);
  }, [orders]);

  useEffect(() => {
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{ source?: string }>;
      if (custom.detail?.source === 'staff') return;
      if (custom.detail?.source === 'reset') {
        const seed = createSeedStaffWorkOrders();
        saveStoredOrders(seed);
        setOrders(seed);
        return;
      }
      setOrders(loadStoredOrders());
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === REVIEW_KEYS.staffOrders) {
        setOrders(loadStoredOrders());
      }
    };
    window.addEventListener(SYNC_EVENT_NAME, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT_NAME, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const activeStaffId = user?.role === 'staff' ? user.id : SAMPLE_STAFF.id;

  const buckets = useMemo(
    () => groupStaffWorkOrders(orders, activeStaffId),
    [orders, activeStaffId]
  );

  const getOrderById = useCallback(
    (id: string) =>
      orders.find((order) => order.id === id && order.assignedToUserId === activeStaffId),
    [orders, activeStaffId]
  );

  const acceptJob = useCallback(
    (id: string) => {
      const target = orders.find((o) => o.id === id && o.assignedToUserId === activeStaffId);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id && order.assignedToUserId === activeStaffId
            ? acceptWorkOrder(order)
            : order
        )
      );
      if (target) {
        pushNotification({
          audience: 'admin',
          title: `${target.reference} accepted`,
          message: `${user?.fullName || 'Staff'} accepted ${target.title} (${target.building}).`,
          linkTo: '/admin/reports',
        });
      }
    },
    [activeStaffId, orders, pushNotification, user]
  );

  const declineJob = useCallback(
    (id: string) => {
      const target = orders.find((o) => o.id === id && o.assignedToUserId === activeStaffId);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id && order.assignedToUserId === activeStaffId
            ? declineWorkOrder(order)
            : order
        )
      );
      if (target) {
        syncStaffOrderTransition(target.reference, { kind: 'declined' });
        pushNotification({
          audience: 'admin',
          title: `${target.reference} declined`,
          message: `${user?.fullName || 'Staff'} declined ${target.title} and returned it to queue.`,
          linkTo: '/admin/reports',
        });
      }
    },
    [activeStaffId, orders, pushNotification, user]
  );

  const startJob = useCallback(
    (id: string) => {
      const target = orders.find((o) => o.id === id && o.assignedToUserId === activeStaffId);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id && order.assignedToUserId === activeStaffId
            ? startWorkOrder(order, 'Today')
            : order
        )
      );
      if (target) {
        syncStaffOrderTransition(target.reference, { kind: 'started' });
        pushNotification({
          audience: 'student',
          title: `Work started on ${target.reference}`,
          message: `Maintenance has started work on ${target.title} at ${target.building}.`,
          linkTo: '/reports',
        });
      }
    },
    [activeStaffId, orders, pushNotification]
  );

  const resolveJob = useCallback(
    (id: string, note: string, photos: ReportPhoto[]) => {
      const target = orders.find((o) => o.id === id && o.assignedToUserId === activeStaffId);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id && order.assignedToUserId === activeStaffId
            ? resolveWorkOrder(order, { note, photos, timestamp: 'Today' })
            : order
        )
      );
      if (target) {
        syncStaffOrderTransition(target.reference, { kind: 'resolved', note, photos });
        pushNotification({
          audience: 'student',
          title: `Report ${target.reference} resolved`,
          message: note.trim() || `${target.title} at ${target.building} has been resolved.`,
          linkTo: '/reports',
        });
        pushNotification({
          audience: 'admin',
          title: `${target.reference} resolved`,
          message: `${user?.fullName || 'Staff'} completed work on ${target.title}.`,
          linkTo: '/admin/overview',
        });
      }
    },
    [activeStaffId, orders, pushNotification, user]
  );

  const value = useMemo(
    () => ({
      orders,
      buckets,
      loading,
      getOrderById,
      acceptJob,
      declineJob,
      startJob,
      resolveJob,
    }),
    [orders, buckets, loading, getOrderById, acceptJob, declineJob, startJob, resolveJob]
  );

  return <StaffContext.Provider value={value}>{children}</StaffContext.Provider>;
}

export function useStaff(): StaffContextValue {
  const ctx = useContext(StaffContext);
  if (!ctx) {
    throw new Error('useStaff must be used inside StaffProvider');
  }
  return ctx;
}

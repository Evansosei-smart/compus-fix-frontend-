import type { ReportPhoto } from '../types/campusfix';
import type { StaffQueueBuckets, StaffWorkOrder } from '../types/staff';

export function groupStaffWorkOrders(
  orders: StaffWorkOrder[],
  staffUserId: string
): StaffQueueBuckets {
  const mine = orders.filter((order) => order.assignedToUserId === staffUserId);
  return {
    needsResponse: mine.filter(
      (o) => o.status === 'Assigned' && o.assignmentState === 'awaiting_response'
    ),
    accepted: mine.filter(
      (o) => o.status === 'Assigned' && o.assignmentState === 'accepted'
    ),
    inProgress: mine.filter(
      (o) => o.status === 'In progress' && o.assignmentState !== 'resolved'
    ),
    resolved: mine.filter((o) => o.status === 'Resolved'),
  };
}

export function acceptWorkOrder(order: StaffWorkOrder): StaffWorkOrder {
  if (order.status !== 'Assigned' || order.assignmentState !== 'awaiting_response') {
    return order;
  }
  return {
    ...order,
    assignmentState: 'accepted',
  };
}

/**
 * Declining returns the job to the administrator for reassignment
 * while strictly keeping its core report status unchanged (Figma Page 6).
 */
export function declineWorkOrder(order: StaffWorkOrder): StaffWorkOrder {
  if (order.status !== 'Assigned') {
    return order;
  }
  return {
    ...order,
    assignmentState: 'declined',
    assignedToUserId: '',
  };
}

export function startWorkOrder(order: StaffWorkOrder, timestamp = 'Today'): StaffWorkOrder {
  if (order.status !== 'Assigned' || order.assignmentState !== 'accepted') {
    return order;
  }
  return {
    ...order,
    status: 'In progress',
    assignmentState: 'in_progress',
    timeline: order.timeline.map((entry) =>
      entry.status === 'In progress'
        ? { ...entry, timestamp, publicNote: 'Work is in progress.' }
        : entry
    ),
  };
}

export function resolveWorkOrder(
  order: StaffWorkOrder,
  options: { note?: string; photos?: ReportPhoto[]; timestamp?: string } = {}
): StaffWorkOrder {
  if (order.status !== 'In progress') {
    return order;
  }
  const timestamp = options.timestamp ?? 'Today';
  const trimmedNote = options.note?.trim() ?? '';
  const photos = options.photos ?? [];

  return {
    ...order,
    status: 'Resolved',
    assignmentState: 'resolved',
    resolvedLabel: 'Resolved today',
    resolutionNote: trimmedNote || undefined,
    resolutionPhotos: [...order.resolutionPhotos, ...photos],
    timeline: order.timeline.map((entry) =>
      entry.status === 'Resolved'
        ? {
            ...entry,
            timestamp,
            publicNote: trimmedNote || undefined,
          }
        : entry
    ),
  };
}

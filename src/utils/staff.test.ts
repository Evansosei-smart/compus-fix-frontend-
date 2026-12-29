import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acceptWorkOrder,
  declineWorkOrder,
  groupStaffWorkOrders,
  resolveWorkOrder,
  startWorkOrder,
} from './staff';
import type { StaffWorkOrder } from '../types/staff';

function makeOrder(overrides: Partial<StaffWorkOrder> = {}): StaffWorkOrder {
  return {
    id: 'wo-1',
    reference: 'CF-1042',
    category: 'Plumbing',
    title: 'Leaking tap in restroom',
    building: 'Building A',
    roomOrDetail: 'Ground floor',
    description: 'Water dripping steadily.',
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
    assignedToUserId: 'staff-1',
    ...overrides,
  };
}

test('groupStaffWorkOrders separates awaiting, accepted, in progress, and resolved jobs', () => {
  const buckets = groupStaffWorkOrders(
    [
      makeOrder({ id: '1', assignmentState: 'awaiting_response', status: 'Assigned' }),
      makeOrder({ id: '2', assignmentState: 'accepted', status: 'Assigned' }),
      makeOrder({ id: '3', assignmentState: 'in_progress', status: 'In progress' }),
      makeOrder({ id: '4', assignmentState: 'resolved', status: 'Resolved' }),
      makeOrder({ id: '5', assignedToUserId: 'other-staff' }),
    ],
    'staff-1'
  );

  assert.equal(buckets.needsResponse.length, 1);
  assert.equal(buckets.accepted.length, 1);
  assert.equal(buckets.inProgress.length, 1);
  assert.equal(buckets.resolved.length, 1);
});

test('acceptWorkOrder keeps core status Assigned while recording acceptance', () => {
  const accepted = acceptWorkOrder(makeOrder());
  assert.equal(accepted.status, 'Assigned');
  assert.equal(accepted.assignmentState, 'accepted');
});

test('declineWorkOrder unassigns job without changing its report status', () => {
  const declined = declineWorkOrder(makeOrder());
  assert.equal(declined.status, 'Assigned');
  assert.equal(declined.assignmentState, 'declined');
  assert.equal(declined.assignedToUserId, '');
});

test('startWorkOrder transitions accepted job to In progress', () => {
  const accepted = acceptWorkOrder(makeOrder());
  const started = startWorkOrder(accepted, 'Today');
  assert.equal(started.status, 'In progress');
  assert.equal(started.assignmentState, 'in_progress');
  const step = started.timeline.find((t) => t.status === 'In progress');
  assert.equal(step?.timestamp, 'Today');
});

test('resolveWorkOrder moves In progress job to Resolved with optional note and photos', () => {
  const inProgress = makeOrder({
    status: 'In progress',
    assignmentState: 'in_progress',
  });
  const resolved = resolveWorkOrder(inProgress, {
    note: 'Replaced washer and tested tap.',
    photos: [{ id: 'p1', name: 'fixed.jpg', size: 1200, type: 'image/jpeg' }],
    timestamp: 'Today',
  });

  assert.equal(resolved.status, 'Resolved');
  assert.equal(resolved.assignmentState, 'resolved');
  assert.equal(resolved.resolutionNote, 'Replaced washer and tested tap.');
  assert.equal(resolved.resolutionPhotos.length, 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { adaptBackendReport } from './reportAdapter';

test('adapts backend report envelopes into the frontend report shape', () => {
  const report = adaptBackendReport({
    _id: '65a123456789abcdef012345',
    reporter: '65b123456789abcdef012345',
    category: { _id: '65c123456789abcdef012345', name: 'Plumbing' },
    title: 'Leaking tap',
    description: 'Water is leaking.',
    location: {
      building: 'Building A',
      area: 'Ground floor',
      details: 'Near the east entrance',
    },
    status: 'in_progress',
    createdAt: '2025-01-01T10:00:00.000Z',
    updatedAt: '2025-01-02T10:00:00.000Z',
    supporterIds: ['65d123456789abcdef012345'],
  });

  assert.equal(report.id, '65a123456789abcdef012345');
  assert.equal(report.ownerId, '65b123456789abcdef012345');
  assert.equal(report.category, 'Plumbing');
  assert.equal(report.building, 'Building A');
  assert.equal(report.roomOrDetail, 'Ground floor · Near the east entrance');
  assert.equal(report.status, 'In progress');
  assert.equal(report.meTooCount, 1);
  assert.deepEqual(report.supportedByUserIds, ['65d123456789abcdef012345']);
  assert.deepEqual(report.studentPhotos, []);
  assert.deepEqual(report.maintenancePhotos, []);
  assert.deepEqual(report.timeline, []);
  assert.equal(report.mapPin, null);
});

test('uses the supplied category for unpopulated create responses and maps rejection', () => {
  const report = adaptBackendReport(
    {
      _id: '65a123456789abcdef012345',
      reporter: '65b123456789abcdef012345',
      category: '65c123456789abcdef012345',
      location: { building: 'Library' },
      status: 'rejected',
    },
    'Electrical'
  );

  assert.equal(report.category, 'Electrical');
  assert.equal(report.status, 'Rejected');
  assert.equal(report.roomOrDetail, '');
  assert.equal(report.meTooCount, 0);
});

test('rejects malformed backend report objects instead of returning invalid data', () => {
  assert.throws(
    () =>
      adaptBackendReport({
        _id: '65a123456789abcdef012345',
        category: { name: 'Plumbing' },
        location: { building: 'Building A' },
        status: 'submitted',
      }),
    /without an owner/
  );
  assert.throws(
    () =>
      adaptBackendReport({
        _id: '65a123456789abcdef012345',
        reporter: '65b123456789abcdef012345',
        category: { name: 'Plumbing' },
        location: { building: 'Building A' },
        status: 'not-a-status',
      }),
    /invalid status/
  );
  assert.throws(() => adaptBackendReport(null), /invalid report/);
});

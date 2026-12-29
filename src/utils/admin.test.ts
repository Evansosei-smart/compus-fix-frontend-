import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdminReport, AdminStaffMember } from '../types/admin';
import {
  assignAdminReport,
  buildAdminOverviewMetrics,
  bulkAssignAdminReports,
  bulkUpdateAdminReportStatus,
  escapeCsvCell,
  exportAdminReportsCsv,
  filterAdminStaff,
  filterAndSortAdminReports,
  updateAdminReportStatus,
  validateCreateStaffInput,
} from './admin';

const STAFF: AdminStaffMember[] = [
  {
    id: 'staff-morgan',
    fullName: 'Morgan Ellis',
    email: 'morgan.ellis@campus.example',
    team: 'General maintenance',
  },
  {
    id: 'staff-jordan',
    fullName: 'Jordan Patel',
    email: 'jordan.patel@campus.example',
    team: 'Electrical',
  },
];

const REPORTS: AdminReport[] = [
  {
    id: 'rep-1',
    reference: 'CF-1048',
    title: 'Loose stair handrail',
    category: 'Other',
    description: 'Handrail feels loose near the top landing.',
    status: 'Submitted',
    priority: 'High',
    building: 'Building B',
    roomOrDetail: 'Level 1',
    submittedLabel: 'Today',
    submittedOrder: 1,
    assignedStaffId: null,
    assignedStaffName: null,
    timeline: [
      { status: 'Submitted', timestamp: 'Today' },
      { status: 'Under review', timestamp: null },
      { status: 'Assigned', timestamp: null },
      { status: 'In progress', timestamp: null },
      { status: 'Resolved', timestamp: null },
    ],
  },
  {
    id: 'rep-2',
    reference: 'CF-1039',
    title: 'Broken chair in study room',
    category: 'Furniture',
    description: 'Chair backrest is broken.',
    status: 'Assigned',
    priority: 'Low',
    building: 'Library',
    roomOrDetail: 'Study room 3',
    submittedLabel: '3 days ago',
    submittedOrder: 4,
    assignedStaffId: 'staff-morgan',
    assignedStaffName: 'Morgan Ellis',
    timeline: [
      { status: 'Submitted', timestamp: '3 days ago' },
      { status: 'Under review', timestamp: '2 days ago' },
      { status: 'Assigned', timestamp: '2 days ago' },
      { status: 'In progress', timestamp: null },
      { status: 'Resolved', timestamp: null },
    ],
  },
  {
    id: 'rep-3',
    reference: 'CF-1038',
    title: 'Heater not working',
    category: 'Heating and cooling',
    description: 'The heater does not turn on, even after the thermostat is adjusted.',
    status: 'Under review',
    priority: 'Medium',
    building: 'Hall A',
    roomOrDetail: 'Room 12',
    submittedLabel: '3 days ago',
    submittedOrder: 5,
    assignedStaffId: null,
    assignedStaffName: null,
    timeline: [
      { status: 'Submitted', timestamp: '3 days ago' },
      { status: 'Under review', timestamp: '2 days ago' },
      { status: 'Assigned', timestamp: null },
      { status: 'In progress', timestamp: null },
      { status: 'Resolved', timestamp: null },
    ],
  },
];

describe('Admin pure logic helpers', () => {
  it('filters reports by status, priority, location, and search text', () => {
    const byStatus = filterAndSortAdminReports(REPORTS, {
      search: '',
      status: 'Under review',
      priority: 'All',
      location: 'All',
      sort: 'newest',
    });
    assert.deepEqual(byStatus.map((r) => r.reference), ['CF-1038']);

    const bySearch = filterAndSortAdminReports(REPORTS, {
      search: 'handrail',
      status: 'All',
      priority: 'High',
      location: 'Building B',
      sort: 'newest',
    });
    assert.deepEqual(bySearch.map((r) => r.reference), ['CF-1048']);
  });

  it('sorts reports by oldest, priority, and status', () => {
    const oldest = filterAndSortAdminReports(REPORTS, {
      search: '',
      status: 'All',
      priority: 'All',
      location: 'All',
      sort: 'oldest',
    });
    assert.deepEqual(oldest.map((r) => r.reference), ['CF-1038', 'CF-1039', 'CF-1048']);

    const byPriority = filterAndSortAdminReports(REPORTS, {
      search: '',
      status: 'All',
      priority: 'All',
      location: 'All',
      sort: 'priority',
    });
    assert.deepEqual(byPriority.map((r) => r.reference), ['CF-1048', 'CF-1038', 'CF-1039']);
  });

  it('moves report to Assigned and records internal assignment note', () => {
    const assigned = assignAdminReport(REPORTS[0], STAFF[1], 'Bring torque wrench.', 'Today');
    assert.equal(assigned.status, 'Assigned');
    assert.equal(assigned.assignedStaffId, 'staff-jordan');
    assert.equal(assigned.assignedStaffName, 'Jordan Patel');
    assert.equal(assigned.assignmentNote, 'Bring torque wrench.');
    assert.equal(assigned.timeline.find((t) => t.status === 'Assigned')?.timestamp, 'Today');
    assert.equal(assigned.timeline.find((t) => t.status === 'Under review')?.timestamp, 'Today');
  });

  it('updates report status and appends optional public update note', () => {
    const updated = updateAdminReportStatus(
      REPORTS[2],
      'In progress',
      'Technician is checking the thermostat wiring.',
      'Today'
    );
    assert.equal(updated.status, 'In progress');
    const inProgressEntry = updated.timeline.find((t) => t.status === 'In progress');
    assert.equal(inProgressEntry?.publicNote, 'Technician is checking the thermostat wiring.');
    assert.equal(updated.timeline.find((t) => t.status === 'Resolved')?.timestamp, null);
  });

  it('filters staff directory and validates duplicate emails on account creation', () => {
    assert.equal(filterAdminStaff(STAFF, 'electrical').length, 1);
    const dupErrors = validateCreateStaffInput(
      {
        fullName: 'Duplicate User',
        email: 'MORGAN.ELLIS@campus.example',
        team: 'Electrical',
        temporaryPassword: 'password123',
      },
      STAFF
    );
    assert.ok(dupErrors.email);

    const shortErrors = validateCreateStaffInput(
      {
        fullName: ' ',
        email: 'bad-email',
        team: '',
        temporaryPassword: '123',
      },
      STAFF
    );
    assert.ok(shortErrors.fullName);
    assert.ok(shortErrors.email);
    assert.ok(shortErrors.team);
    assert.ok(shortErrors.temporaryPassword);
  });

  it('computes overview KPI metrics and status/building/category breakdowns accurately', () => {
    const withResolved: AdminReport[] = [
      ...REPORTS,
      {
        ...REPORTS[0],
        id: 'rep-4',
        reference: 'CF-1049',
        status: 'Resolved',
        building: 'Building B',
      },
    ];
    const metrics = buildAdminOverviewMetrics(withResolved);
    assert.equal(metrics.total, 4);
    assert.equal(metrics.resolved, 1);
    assert.equal(metrics.open, 3);
    assert.equal(metrics.resolutionRate, 25);
    assert.equal(metrics.topBuildings[0].building, 'Building B');
    assert.equal(metrics.topBuildings[0].count, 2);
    assert.equal(metrics.categoryBreakdown[0].category, 'Other');
    assert.equal(metrics.categoryBreakdown[0].count, 2);
    assert.equal(metrics.categoryBreakdown[0].percent, 100);

    const byCategory = filterAndSortAdminReports(withResolved, {
      search: '',
      status: 'All',
      priority: 'All',
      location: 'All',
      category: 'Furniture',
      sort: 'newest',
    });
    assert.deepEqual(byCategory.map((r) => r.reference), ['CF-1039']);
  });

  it('escapes RFC 4180 CSV cells and neutralizes formula injection', () => {
    assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
    assert.equal(escapeCsvCell('+cmd|"/C calc"'), "\"'+cmd|\"\"/C calc\"\"\"");
    assert.equal(escapeCsvCell('Leak, Building A'), '"Leak, Building A"');
    const csv = exportAdminReportsCsv([
      { ...REPORTS[0], title: '=HYPERLINK("bad")', roomOrDetail: 'Room "A", Floor 1' },
    ]);
    assert.ok(csv.startsWith('Reference,Title,Category,Status,Priority,Building,Room / Detail,Assigned Staff,Submitted\r\n'));
    assert.ok(csv.includes('"\'=HYPERLINK(""bad"")"'));
    assert.ok(csv.includes('"Room ""A"", Floor 1"'));
  });

  it('bulk assigns and bulk updates statuses only for selected report IDs', () => {
    const assigned = bulkAssignAdminReports(REPORTS, ['rep-1', 'rep-3'], STAFF[1], 'Today');
    assert.equal(assigned[0].status, 'Assigned');
    assert.equal(assigned[0].assignedStaffId, 'staff-jordan');
    assert.equal(assigned[1].assignedStaffId, 'staff-morgan');
    assert.equal(assigned[2].status, 'Assigned');

    const updated = bulkUpdateAdminReportStatus(REPORTS, ['rep-1'], 'In progress', 'Today');
    assert.equal(updated[0].status, 'In progress');
    assert.equal(updated[1].status, 'Assigned');
    assert.equal(updated[2].status, 'Under review');
  });
});

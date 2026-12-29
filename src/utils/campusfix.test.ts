import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLocationLine,
  formatNextReference,
  getRoleHomePath,
  getSafeNextPath,
  getStatusStepNumber,
  isPathAllowedForRole,
  isValidEmail,
  resolvePostSignInPath,
  toggleMeTooVote,
  toPublicReportSummary,
  validatePhotoFiles,
  findSimilarReports,
  buildInitialTimeline,
} from './campusfix';
import type { MaintenanceReport } from '../types/campusfix';

function makeReport(overrides: Partial<MaintenanceReport> = {}): MaintenanceReport {
  return {
    id: 'r-1',
    reference: 'CF-1042',
    ownerId: 'user-owner',
    category: 'Plumbing',
    title: 'Leaking tap in restroom',
    description: 'Water dripping steadily.',
    building: 'Building A',
    roomOrDetail: 'Ground floor',
    status: 'Submitted',
    submittedAt: 'Today, 09:15',
    updatedAt: 'Today, 09:15',
    relativeLabel: 'Submitted today',
    studentPhotos: [],
    maintenancePhotos: [],
    timeline: buildInitialTimeline('Today, 09:15'),
    meTooCount: 4,
    supportedByUserIds: [],
    ...overrides,
  };
}

test('getStatusStepNumber maps all five core statuses accurately', () => {
  assert.equal(getStatusStepNumber('Submitted'), 1);
  assert.equal(getStatusStepNumber('Under review'), 2);
  assert.equal(getStatusStepNumber('Assigned'), 3);
  assert.equal(getStatusStepNumber('In progress'), 4);
  assert.equal(getStatusStepNumber('Resolved'), 5);
});

test('formatLocationLine omits trailing separator when detail is blank', () => {
  assert.equal(formatLocationLine('Building A', 'Ground floor'), 'Building A · Ground floor');
  assert.equal(formatLocationLine('Library', '  '), 'Library');
});

test('formatNextReference increments highest CF number', () => {
  assert.equal(formatNextReference(['CF-1038', 'CF-1042', 'CF-1021']), 'CF-1043');
  assert.equal(formatNextReference([]), 'CF-1042');
});

test('validatePhotoFiles enforces allowed MIME types, 10 MB limit, and max 5 files', () => {
  const result = validatePhotoFiles(
    [
      { name: 'ok.jpg', size: 1024, type: 'image/jpeg' },
      { name: 'bad.gif', size: 1024, type: 'image/gif' },
      { name: 'huge.png', size: 11 * 1024 * 1024, type: 'image/png' },
      { name: 'ok2.webp', size: 2048, type: 'image/webp' },
      { name: 'overflow.png', size: 1024, type: 'image/png' },
    ],
    4
  );

  assert.equal(result.accepted.length, 1);
  assert.equal(result.accepted[0].name, 'ok.jpg');
  assert.equal(result.rejected.length, 4);
  assert.equal(result.limitReached, true);
});

test('toPublicReportSummary hides private reporter identity fields', () => {
  const publicSummary = toPublicReportSummary(makeReport(), 'user-other');
  assert.equal('ownerId' in publicSummary, false);
  assert.equal('email' in publicSummary, false);
  assert.equal(publicSummary.hasSupported, false);
  assert.equal(publicSummary.isOwnReport, false);
});

test('toggleMeTooVote requires auth, blocks own report, and toggles once per user', () => {
  const report = makeReport();

  const signedOut = toggleMeTooVote(report, null);
  assert.equal(signedOut.ok, false);
  if (!signedOut.ok) assert.equal(signedOut.reason, 'auth_required');

  const own = toggleMeTooVote(report, 'user-owner');
  assert.equal(own.ok, false);
  if (!own.ok) assert.equal(own.reason, 'own_report');

  const added = toggleMeTooVote(report, 'user-student');
  assert.equal(added.ok, true);
  if (added.ok) {
    assert.equal(added.supported, true);
    assert.equal(added.report.meTooCount, 5);
    const removed = toggleMeTooVote(added.report, 'user-student');
    assert.equal(removed.ok, true);
    if (removed.ok) {
      assert.equal(removed.supported, false);
      assert.equal(removed.report.meTooCount, 4);
    }
  }
});

test('findSimilarReports matches active reports by category and building only', () => {
  const reports = [
    makeReport({ id: '1', category: 'Plumbing', building: 'Building A', status: 'Under review' }),
    makeReport({ id: '2', category: 'Plumbing', building: 'Building A', status: 'Resolved' }),
    makeReport({ id: '3', category: 'Lighting', building: 'Building A', status: 'Submitted' }),
    makeReport({ id: '4', category: 'Plumbing', building: 'Building B', status: 'Submitted' }),
  ];

  const matches = findSimilarReports(reports, 'Plumbing', 'Building A', 'user-student');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, '1');
});

test('isValidEmail checks basic email format', () => {
  assert.equal(isValidEmail('sam.mensah@campus.example'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('getSafeNextPath blocks external and protocol-relative redirects', () => {
  assert.equal(getSafeNextPath('/report', '/reports'), '/report');
  assert.equal(getSafeNextPath('//evil.example/phish', '/reports'), '/reports');
  assert.equal(getSafeNextPath('https://evil.example', '/reports'), '/reports');
  assert.equal(getSafeNextPath('/\\evil.example', '/reports'), '/reports');
  assert.equal(getSafeNextPath(null, '/reports'), '/reports');
});

test('getRoleHomePath maps each authenticated role to its dashboard', () => {
  assert.equal(getRoleHomePath('student'), '/reports');
  assert.equal(getRoleHomePath('staff'), '/staff/assigned');
  assert.equal(getRoleHomePath('admin'), '/admin/reports');
});

test('resolvePostSignInPath honors same-role return paths and blocks cross-role paths', () => {
  assert.equal(resolvePostSignInPath('student', '/report'), '/report');
  assert.equal(resolvePostSignInPath('student', '/admin/reports'), '/reports');
  assert.equal(resolvePostSignInPath('staff', '/staff/history'), '/staff/history');
  assert.equal(resolvePostSignInPath('staff', '/admin/staff'), '/staff/assigned');
  assert.equal(resolvePostSignInPath('admin', '/admin/settings'), '/admin/settings');
  assert.equal(resolvePostSignInPath('admin', '/reports'), '/admin/reports');
  assert.equal(resolvePostSignInPath('staff', '/nearby'), '/nearby');
  assert.equal(resolvePostSignInPath('student', '//evil.example'), '/reports');
  assert.equal(resolvePostSignInPath('admin', '/signin'), '/admin/reports');
});

test('isPathAllowedForRole protects role-specific workspaces', () => {
  assert.equal(isPathAllowedForRole('/admin/reports', 'student'), false);
  assert.equal(isPathAllowedForRole('/staff/assigned', 'student'), false);
  assert.equal(isPathAllowedForRole('/admin/reports', 'staff'), false);
  assert.equal(isPathAllowedForRole('/reports', 'admin'), false);
  assert.equal(isPathAllowedForRole('/nearby', 'staff'), true);
});


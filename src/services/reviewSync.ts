import type { MaintenanceReport, ReportPhoto, ReportStatus } from '../types/campusfix';
import type { AdminReport } from '../types/admin';
import type { StaffWorkOrder, WorkOrderPriority } from '../types/staff';
import { CORE_STATUSES } from '../types/campusfix';
import { assignAdminReport, updateAdminReportStatus } from '../utils/admin';

export const SYNC_EVENT_NAME = 'campusfix:review-sync';

export const REVIEW_KEYS = {
  user: 'campusfix_review_user_v1',
  users: 'campusfix_review_users_v1',
  reports: 'campusfix_review_reports_v1',
  adminReports: 'campusfix_review_admin_reports_v1',
  adminStaff: 'campusfix_review_admin_staff_v1',
  adminSettings: 'campusfix_review_admin_settings_v1',
  adminCategories: 'campusfix_review_admin_categories_v1',
  adminDepartments: 'campusfix_review_admin_departments_v1',
  adminAudit: 'campusfix_review_admin_audit_v1',
  adminBuildings: 'campusfix_review_admin_buildings_v1',
  staffOrders: 'campusfix_review_staff_orders_v1',
  notifications: 'campusfix_review_notifications_v1',
  draft: 'campusfix_report_draft_v1',
} as const;

export function emitReviewSync(source: 'reports' | 'admin' | 'staff' | 'reset'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: { source } }));
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota issues gracefully.
  }
}

export function resetAllReviewData(): void {
  Object.values(REVIEW_KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage removal errors.
    }
  });
  emitReviewSync('reset');
}

function formatNowLabel(): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

/**
 * Rebuild a report timeline cleanly up to `nextStatus`, preserving earlier timestamps.
 */
function advanceTimeline(
  existingTimeline: MaintenanceReport['timeline'],
  nextStatus: ReportStatus,
  publicNote?: string,
  timestampLabel = 'Today'
): MaintenanceReport['timeline'] {
  const nextIndex = CORE_STATUSES.indexOf(nextStatus);
  return CORE_STATUSES.map((step, idx) => {
    const prev = existingTimeline.find((e) => e.status === step);
    if (idx === nextIndex) {
      return {
        status: step,
        timestamp: `Current · ${timestampLabel}`,
        publicNote: publicNote?.trim() || prev?.publicNote,
      };
    }
    if (idx < nextIndex) {
      return {
        status: step,
        timestamp: prev?.timestamp?.replace(/^Current · /, '') || timestampLabel,
        publicNote: prev?.publicNote,
      };
    }
    return { status: step, timestamp: null, publicNote: undefined };
  });
}

/**
 * Called when a Student submits a new report in review mode.
 * Mirrors it into Admin Reports storage immediately.
 */
export function syncStudentReportCreated(report: MaintenanceReport): void {
  const adminReports = readJson<AdminReport[]>(REVIEW_KEYS.adminReports, []);
  if (adminReports.some((r) => r.reference === report.reference)) return;

  const minOrder = adminReports.reduce((min, r) => Math.min(min, r.submittedOrder), 1);
  const mirrored: AdminReport = {
    id: `adm-${report.reference.toLowerCase()}`,
    reference: report.reference,
    title: report.title,
    category: report.category,
    description: report.description,
    status: report.status,
    priority: 'Medium' as WorkOrderPriority,
    building: report.building,
    roomOrDetail: report.roomOrDetail || 'Unspecified',
    submittedLabel: 'Today',
    submittedOrder: minOrder - 1,
    assignedStaffId: null,
    assignedStaffName: null,
    studentPhotos: report.studentPhotos,
    maintenancePhotos: report.maintenancePhotos,
    timeline: report.timeline,
  };

  writeJson(REVIEW_KEYS.adminReports, [mirrored, ...adminReports]);
  emitReviewSync('reports');
}

export function syncStudentReportUpdated(report: MaintenanceReport): void {
  const adminReports = readJson<AdminReport[]>(REVIEW_KEYS.adminReports, []);
  const idx = adminReports.findIndex((r) => r.reference === report.reference);
  if (idx === -1) return;

  const next = [...adminReports];
  next[idx] = {
    ...next[idx],
    title: report.title,
    description: report.description,
    building: report.building,
    roomOrDetail: report.roomOrDetail || 'Unspecified',
    studentPhotos: report.studentPhotos,
  };
  writeJson(REVIEW_KEYS.adminReports, next);
  emitReviewSync('reports');
}

export function syncStudentReportDeleted(reference: string): void {
  const adminReports = readJson<AdminReport[]>(REVIEW_KEYS.adminReports, []);
  const nextAdmin = adminReports.filter((r) => r.reference !== reference);
  if (nextAdmin.length !== adminReports.length) {
    writeJson(REVIEW_KEYS.adminReports, nextAdmin);
  }
  const staffOrders = readJson<StaffWorkOrder[]>(REVIEW_KEYS.staffOrders, []);
  const nextStaff = staffOrders.filter((o) => o.reference !== reference);
  if (nextStaff.length !== staffOrders.length) {
    writeJson(REVIEW_KEYS.staffOrders, nextStaff);
  }
  emitReviewSync('reports');
}

/**
 * Called when Admin assigns a report to a staff member (single or bulk).
 * Syncs Student report status/timeline and creates/updates the Staff work order.
 */
export function syncAdminReportAssigned(
  adminReport: AdminReport,
  staffMember: { id: string; fullName: string; team: string },
  note: string
): void {
  const nowLabel = formatNowLabel();

  // 1. Update matching Student report
  const studentReports = readJson<MaintenanceReport[]>(REVIEW_KEYS.reports, []);
  const sIdx = studentReports.findIndex((r) => r.reference === adminReport.reference);
  if (sIdx !== -1) {
    const nextStudent = [...studentReports];
    const current = nextStudent[sIdx];
    nextStudent[sIdx] = {
      ...current,
      status: 'Assigned',
      updatedAt: nowLabel,
      relativeLabel: 'Updated today',
      timeline: advanceTimeline(
        current.timeline,
        'Assigned',
        `Assigned to ${staffMember.fullName} (${staffMember.team}).`,
        'Today'
      ),
    };
    writeJson(REVIEW_KEYS.reports, nextStudent);
  }

  // 2. Create or update matching Staff work order
  const staffOrders = readJson<StaffWorkOrder[]>(REVIEW_KEYS.staffOrders, []);
  const wIdx = staffOrders.findIndex((o) => o.reference === adminReport.reference);
  const updatedAdmin = assignAdminReport(adminReport, { ...staffMember, email: '' }, note, 'Today');

  if (wIdx !== -1) {
    const nextStaff = [...staffOrders];
    const prevOrder = nextStaff[wIdx];
    nextStaff[wIdx] = {
      ...prevOrder,
      status: 'Assigned',
      assignmentState: 'awaiting_response',
      assignedToUserId: staffMember.id,
      assignedLabel: 'Assigned today',
      internalNote: note.trim() || prevOrder.internalNote,
      timeline: updatedAdmin.timeline,
    };
    writeJson(REVIEW_KEYS.staffOrders, nextStaff);
  } else {
    const createdOrder: StaffWorkOrder = {
      id: `wo-${adminReport.reference.toLowerCase()}`,
      reference: adminReport.reference,
      category: adminReport.category,
      title: adminReport.title,
      building: adminReport.building,
      roomOrDetail: adminReport.roomOrDetail,
      description: adminReport.description,
      status: 'Assigned',
      priority: adminReport.priority,
      assignmentState: 'awaiting_response',
      assignedLabel: 'Assigned today',
      internalNote: note.trim() || undefined,
      photos:
        sIdx !== -1 && studentReports[sIdx].studentPhotos.length > 0
          ? studentReports[sIdx].studentPhotos
          : adminReport.studentPhotos ?? [],
      resolutionPhotos: adminReport.maintenancePhotos ?? [],
      timeline: updatedAdmin.timeline,
      assignedToUserId: staffMember.id,
    };
    writeJson(REVIEW_KEYS.staffOrders, [createdOrder, ...staffOrders]);
  }

  emitReviewSync('admin');
}

/**
 * Called when Admin updates a report's status (single or bulk).
 */
export function syncAdminReportStatusChanged(
  reference: string,
  nextStatus: ReportStatus,
  publicUpdate: string
): void {
  const nowLabel = formatNowLabel();

  const studentReports = readJson<MaintenanceReport[]>(REVIEW_KEYS.reports, []);
  const sIdx = studentReports.findIndex((r) => r.reference === reference);
  if (sIdx !== -1) {
    const nextStudent = [...studentReports];
    const current = nextStudent[sIdx];
    nextStudent[sIdx] = {
      ...current,
      status: nextStatus,
      updatedAt: nowLabel,
      resolvedAt: nextStatus === 'Resolved' ? nowLabel : current.resolvedAt,
      relativeLabel: nextStatus === 'Resolved' ? 'Resolved today' : 'Updated today',
      timeline: advanceTimeline(current.timeline, nextStatus, publicUpdate, 'Today'),
    };
    writeJson(REVIEW_KEYS.reports, nextStudent);
  }

  const staffOrders = readJson<StaffWorkOrder[]>(REVIEW_KEYS.staffOrders, []);
  const wIdx = staffOrders.findIndex((o) => o.reference === reference);
  if (wIdx !== -1) {
    const nextStaff = [...staffOrders];
    const current = nextStaff[wIdx];
    nextStaff[wIdx] = {
      ...current,
      status: nextStatus,
      assignmentState:
        nextStatus === 'Resolved'
          ? 'resolved'
          : nextStatus === 'In progress'
            ? 'in_progress'
            : current.assignmentState,
      resolvedLabel: nextStatus === 'Resolved' ? 'Resolved today' : current.resolvedLabel,
      timeline: advanceTimeline(current.timeline, nextStatus, publicUpdate, 'Today'),
    };
    writeJson(REVIEW_KEYS.staffOrders, nextStaff);
  }

  emitReviewSync('admin');
}

/**
 * Called when Staff declines, starts, or resolves a work order.
 */
export function syncStaffOrderTransition(
  reference: string,
  event:
    | { kind: 'declined' }
    | { kind: 'started' }
    | { kind: 'resolved'; note: string; photos: ReportPhoto[] }
): void {
  const nowLabel = formatNowLabel();
  const adminReports = readJson<AdminReport[]>(REVIEW_KEYS.adminReports, []);
  const aIdx = adminReports.findIndex((r) => r.reference === reference);
  const studentReports = readJson<MaintenanceReport[]>(REVIEW_KEYS.reports, []);
  const sIdx = studentReports.findIndex((r) => r.reference === reference);

  if (event.kind === 'declined') {
    if (aIdx !== -1) {
      const nextAdmin = [...adminReports];
      nextAdmin[aIdx] = {
        ...nextAdmin[aIdx],
        assignedStaffId: null,
        assignedStaffName: null,
        assignmentNote: 'Previous assignee declined; awaiting reassignment.',
      };
      writeJson(REVIEW_KEYS.adminReports, nextAdmin);
    }
    emitReviewSync('staff');
    return;
  }

  if (event.kind === 'started') {
    if (aIdx !== -1) {
      const nextAdmin = [...adminReports];
      nextAdmin[aIdx] = updateAdminReportStatus(
        nextAdmin[aIdx],
        'In progress',
        'Work has started.',
        'Today'
      );
      writeJson(REVIEW_KEYS.adminReports, nextAdmin);
    }
    if (sIdx !== -1) {
      const nextStudent = [...studentReports];
      nextStudent[sIdx] = {
        ...nextStudent[sIdx],
        status: 'In progress',
        updatedAt: nowLabel,
        relativeLabel: 'Updated today',
        timeline: advanceTimeline(
          nextStudent[sIdx].timeline,
          'In progress',
          'Work has started.',
          'Today'
        ),
      };
      writeJson(REVIEW_KEYS.reports, nextStudent);
    }
    emitReviewSync('staff');
    return;
  }

  // resolved
  const resolutionNote = event.note.trim() || 'Work order marked resolved by maintenance staff.';
  if (aIdx !== -1) {
    const nextAdmin = [...adminReports];
    const updated = updateAdminReportStatus(
      nextAdmin[aIdx],
      'Resolved',
      resolutionNote,
      'Today'
    );
    nextAdmin[aIdx] = {
      ...updated,
      maintenancePhotos:
        event.photos.length > 0 ? event.photos : nextAdmin[aIdx].maintenancePhotos,
    };
    writeJson(REVIEW_KEYS.adminReports, nextAdmin);
  }
  if (sIdx !== -1) {
    const nextStudent = [...studentReports];
    nextStudent[sIdx] = {
      ...nextStudent[sIdx],
      status: 'Resolved',
      updatedAt: nowLabel,
      resolvedAt: nowLabel,
      relativeLabel: 'Resolved today',
      maintenancePhotos:
        event.photos.length > 0 ? event.photos : nextStudent[sIdx].maintenancePhotos,
      timeline: advanceTimeline(
        nextStudent[sIdx].timeline,
        'Resolved',
        resolutionNote,
        'Today'
      ),
    };
    writeJson(REVIEW_KEYS.reports, nextStudent);
  }
  emitReviewSync('staff');
}

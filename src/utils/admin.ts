import { CORE_STATUSES, type ReportStatus } from '../types/campusfix';
import type {
  AdminFilterState,
  AdminReport,
  AdminStaffMember,
  CreateStaffInput,
  CreateStaffValidationErrors,
} from '../types/admin';
import type { WorkOrderPriority } from '../types/staff';
import { isValidEmail } from './campusfix';

const PRIORITY_RANK: Record<WorkOrderPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

const STATUS_RANK: Record<ReportStatus, number> = CORE_STATUSES.reduce(
  (acc, status, index) => {
    acc[status] = index;
    return acc;
  },
  {} as Record<ReportStatus, number>
);
STATUS_RANK.Rejected = CORE_STATUSES.length;

export function filterAndSortAdminReports(
  reports: AdminReport[],
  filters: AdminFilterState
): AdminReport[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = reports.filter((report) => {
    if (filters.status !== 'All' && report.status !== filters.status) {
      return false;
    }
    if (filters.priority !== 'All' && report.priority !== filters.priority) {
      return false;
    }
    if (filters.location !== 'All' && report.building !== filters.location) {
      return false;
    }
    if (filters.category && filters.category !== 'All' && report.category !== filters.category) {
      return false;
    }
    if (query) {
      const haystack = [
        report.reference,
        report.title,
        report.category,
        report.building,
        report.roomOrDetail,
        report.status,
        report.assignedStaffName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sort) {
      case 'oldest':
        return b.submittedOrder - a.submittedOrder;
      case 'priority': {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        return diff !== 0 ? diff : a.submittedOrder - b.submittedOrder;
      }
      case 'status': {
        const diff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
        return diff !== 0 ? diff : a.submittedOrder - b.submittedOrder;
      }
      case 'report':
        return a.title.localeCompare(b.title);
      case 'newest':
      default:
        return a.submittedOrder - b.submittedOrder;
    }
  });

  return sorted;
}

export function getUniqueReportLocations(reports: AdminReport[]): string[] {
  return Array.from(new Set(reports.map((report) => report.building))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getUniqueReportCategories(reports: AdminReport[]): string[] {
  return Array.from(new Set(reports.map((report) => report.category))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function filterAdminStaff(
  staff: AdminStaffMember[],
  search: string
): AdminStaffMember[] {
  const query = search.trim().toLowerCase();
  if (!query) return staff;
  return staff.filter((member) => {
    const haystack = `${member.fullName} ${member.email} ${member.team}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function assignAdminReport(
  report: AdminReport,
  staff: AdminStaffMember,
  note: string,
  timestampLabel = 'Today'
): AdminReport {
  const trimmedNote = note.trim();
  const nextTimeline = report.timeline.map((entry) => {
    if (entry.status === 'Submitted' && !entry.timestamp) {
      return { ...entry, timestamp: timestampLabel };
    }
    if (entry.status === 'Under review' && !entry.timestamp) {
      return { ...entry, timestamp: timestampLabel };
    }
    if (entry.status === 'Assigned') {
      return {
        ...entry,
        timestamp: timestampLabel,
        publicNote: entry.publicNote ?? `Assigned to ${staff.fullName}.`,
      };
    }
    return entry;
  });

  return {
    ...report,
    status: 'Assigned',
    assignedStaffId: staff.id,
    assignedStaffName: staff.fullName,
    assignmentNote: trimmedNote || report.assignmentNote,
    timeline: nextTimeline,
  };
}

export function updateAdminReportStatus(
  report: AdminReport,
  nextStatus: ReportStatus,
  publicUpdate: string,
  timestampLabel = 'Today'
): AdminReport {
  const trimmedUpdate = publicUpdate.trim();
  const nextIndex = STATUS_RANK[nextStatus];

  const nextTimeline = CORE_STATUSES.map((step, index) => {
    const existing = report.timeline.find((entry) => entry.status === step);
    if (index === nextIndex) {
      return {
        status: step,
        timestamp: timestampLabel,
        publicNote: trimmedUpdate || existing?.publicNote,
      };
    }
    if (index < nextIndex) {
      return {
        status: step,
        timestamp: existing?.timestamp ?? timestampLabel,
        publicNote: existing?.publicNote,
      };
    }
    return {
      status: step,
      timestamp: null,
      publicNote: undefined,
    };
  });

  return {
    ...report,
    status: nextStatus,
    timeline: nextTimeline,
  };
}

export function validateCreateStaffInput(
  input: CreateStaffInput,
  existingStaff: AdminStaffMember[]
): CreateStaffValidationErrors {
  const errors: CreateStaffValidationErrors = {};
  const trimmedName = input.fullName.trim();
  const normalizedEmail = input.email.trim().toLowerCase();

  if (!trimmedName) {
    errors.fullName = 'Enter the staff member’s full name.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!isValidEmail(normalizedEmail)) {
    errors.email = 'Enter a valid work email address.';
  } else if (
    existingStaff.some((member) => member.email.toLowerCase() === normalizedEmail)
  ) {
    errors.email = 'A staff account with this work email already exists.';
  }

  if (!input.team.trim()) {
    errors.team = 'Choose a team.';
  }

  if (input.temporaryPassword.trim().length < 6) {
    errors.temporaryPassword = 'Temporary password must be at least 6 characters.';
  }

  return errors;
}

export interface AdminOverviewMetrics {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  resolutionRate: number;
  statusBreakdown: Array<{ status: ReportStatus; count: number; percent: number }>;
  topBuildings: Array<{ building: string; count: number; percent: number }>;
  categoryBreakdown: Array<{ category: string; count: number; percent: number }>;
}

export function buildAdminOverviewMetrics(reports: AdminReport[]): AdminOverviewMetrics {
  const total = reports.length;
  const statusCounts = CORE_STATUSES.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<ReportStatus, number>
  );
  statusCounts.Rejected = 0;
  const buildingCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();

  for (const report of reports) {
    statusCounts[report.status] = (statusCounts[report.status] ?? 0) + 1;
    buildingCounts.set(report.building, (buildingCounts.get(report.building) ?? 0) + 1);
    categoryCounts.set(report.category, (categoryCounts.get(report.category) ?? 0) + 1);
  }

  const resolved = statusCounts.Resolved;
  const inProgress = statusCounts['In progress'];
  const open = total - resolved;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const statusBreakdown = CORE_STATUSES.map((status) => ({
    status,
    count: statusCounts[status],
    percent: total > 0 ? Math.round((statusCounts[status] / total) * 100) : 0,
  }));

  const sortedBuildings = Array.from(buildingCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);
  const maxBuildingCount = sortedBuildings[0]?.[1] ?? 1;

  const topBuildings = sortedBuildings.map(([building, count]) => ({
    building,
    count,
    percent: Math.round((count / maxBuildingCount) * 100),
  }));

  const sortedCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6);
  const maxCategoryCount = sortedCategories[0]?.[1] ?? 1;

  const categoryBreakdown = sortedCategories.map(([category, count]) => ({
    category,
    count,
    percent: Math.round((count / maxCategoryCount) * 100),
  }));

  return {
    total,
    open,
    inProgress,
    resolved,
    resolutionRate,
    statusBreakdown,
    topBuildings,
    categoryBreakdown,
  };
}

/**
 * RFC 4180 CSV cell escaping with spreadsheet formula-injection neutralization.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function exportAdminReportsCsv(reports: AdminReport[]): string {
  const headers = [
    'Reference',
    'Title',
    'Category',
    'Status',
    'Priority',
    'Building',
    'Room / Detail',
    'Assigned Staff',
    'Submitted',
  ];
  const rows = reports.map((report) =>
    [
      report.reference,
      report.title,
      report.category,
      report.status,
      report.priority,
      report.building,
      report.roomOrDetail,
      report.assignedStaffName ?? 'Unassigned',
      report.submittedLabel,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\r\n');
}

export function bulkAssignAdminReports(
  reports: AdminReport[],
  targetIds: string[],
  staff: AdminStaffMember,
  timestampLabel = 'Today'
): AdminReport[] {
  const idSet = new Set(targetIds);
  return reports.map((report) =>
    idSet.has(report.id)
      ? assignAdminReport(report, staff, `Bulk assigned to ${staff.fullName}.`, timestampLabel)
      : report
  );
}

export function bulkUpdateAdminReportStatus(
  reports: AdminReport[],
  targetIds: string[],
  nextStatus: ReportStatus,
  timestampLabel = 'Today'
): AdminReport[] {
  const idSet = new Set(targetIds);
  return reports.map((report) =>
    idSet.has(report.id)
      ? updateAdminReportStatus(report, nextStatus, '', timestampLabel)
      : report
  );
}

import {
  CORE_STATUSES,
  PHOTO_RULES,
  type MaintenanceReport,
  type PublicReportSummary,
  type RejectedPhotoFile,
  type ReportStatus,
  type StatusUpdateEntry,
  type UserRole,
} from '../types/campusfix';

export function getStatusStepIndex(status: ReportStatus): number {
  const index = CORE_STATUSES.indexOf(status);
  return index === -1 ? 0 : index;
}

export function getStatusStepNumber(status: ReportStatus): number {
  return getStatusStepIndex(status) + 1;
}

export function formatLocationLine(building: string, roomOrDetail?: string): string {
  const trimmedBuilding = building.trim();
  const trimmedDetail = (roomOrDetail ?? '').trim();
  if (!trimmedDetail) {
    return trimmedBuilding;
  }
  return `${trimmedBuilding} · ${trimmedDetail}`;
}

export function formatNextReference(existingRefs: string[]): string {
  const numericValues = existingRefs
    .map((ref) => {
      const match = /^CF-(\d+)$/i.exec(ref.trim());
      return match ? Number.parseInt(match[1], 10) : 0;
    })
    .filter((value) => Number.isFinite(value) && value > 0);
  const maxVal = numericValues.length > 0 ? Math.max(...numericValues) : 1041;
  return `CF-${maxVal + 1}`;
}

export function deriveReportTitle(description: string, category: string): string {
  const cleaned = description.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return `${category || 'Maintenance'} issue`;
  }
  const firstSentence = cleaned.split(/[.!?]/)[0]?.trim() || cleaned;
  if (firstSentence.length <= 54) {
    return firstSentence;
  }
  return `${firstSentence.slice(0, 51).trimEnd()}…`;
}

export interface FileLike {
  name: string;
  size: number;
  type: string;
}

export interface PhotoValidationResult<T extends FileLike> {
  accepted: T[];
  rejected: RejectedPhotoFile[];
  limitReached: boolean;
}

export function validatePhotoFiles<T extends FileLike>(
  incomingFiles: T[],
  existingCount: number,
  makeId: (index: number) => string = (index) => `rejected-${index}`
): PhotoValidationResult<T> {
  const accepted: T[] = [];
  const rejected: RejectedPhotoFile[] = [];
  let slotsLeft = Math.max(0, PHOTO_RULES.maxCount - existingCount);

  incomingFiles.forEach((file, index) => {
    const normalizedType = file.type.toLowerCase();
    const isAllowedType = (PHOTO_RULES.allowedTypes as readonly string[]).includes(
      normalizedType
    );

    if (!isAllowedType) {
      rejected.push({
        id: makeId(index),
        name: file.name,
        reason: 'Unsupported file type. Use JPEG, PNG, or WebP.',
      });
      return;
    }

    if (file.size > PHOTO_RULES.maxBytes) {
      rejected.push({
        id: makeId(index),
        name: file.name,
        reason: 'File is too large. Maximum size is 10 MB.',
      });
      return;
    }

    if (slotsLeft <= 0) {
      rejected.push({
        id: makeId(index),
        name: file.name,
        reason: `Limit reached (${PHOTO_RULES.maxCount} of ${PHOTO_RULES.maxCount}).`,
      });
      return;
    }

    accepted.push(file);
    slotsLeft -= 1;
  });

  return {
    accepted,
    rejected,
    limitReached: existingCount + accepted.length >= PHOTO_RULES.maxCount,
  };
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function findSimilarReports(
  reports: MaintenanceReport[],
  category: string,
  building: string,
  currentUserId: string | null
): PublicReportSummary[] {
  const normCategory = category.trim().toLowerCase();
  const normBuilding = building.trim().toLowerCase();
  if (!normCategory || !normBuilding) {
    return [];
  }

  return reports
    .filter(
      (report) =>
        report.status !== 'Resolved' &&
        report.status !== 'Rejected' &&
        report.category.trim().toLowerCase() === normCategory &&
        report.building.trim().toLowerCase() === normBuilding
    )
    .map((report) => toPublicReportSummary(report, currentUserId));
}

export function toPublicReportSummary(
  report: MaintenanceReport,
  currentUserId: string | null
): PublicReportSummary {
  return {
    id: report.id,
    reference: report.reference,
    category: report.category,
    title: report.title,
    building: report.building,
    roomOrDetail: report.roomOrDetail,
    status: report.status,
    relativeLabel: report.relativeLabel,
    meTooCount: report.meTooCount,
    hasSupported: currentUserId
      ? report.supportedByUserIds.includes(currentUserId)
      : false,
    isOwnReport: currentUserId ? report.ownerId === currentUserId : false,
  };
}

export type ToggleVoteResult =
  | { ok: true; report: MaintenanceReport; supported: boolean }
  | { ok: false; reason: 'auth_required' | 'own_report' };

export function toggleMeTooVote(
  report: MaintenanceReport,
  userId: string | null
): ToggleVoteResult {
  if (!userId) {
    return { ok: false, reason: 'auth_required' };
  }
  if (report.ownerId === userId) {
    return { ok: false, reason: 'own_report' };
  }

  const alreadySupported = report.supportedByUserIds.includes(userId);
  const nextSupporters = alreadySupported
    ? report.supportedByUserIds.filter((id) => id !== userId)
    : [...report.supportedByUserIds, userId];

  const delta = alreadySupported ? -1 : 1;
  return {
    ok: true,
    supported: !alreadySupported,
    report: {
      ...report,
      supportedByUserIds: nextSupporters,
      meTooCount: Math.max(0, report.meTooCount + delta),
    },
  };
}

export function buildInitialTimeline(timestamp: string): StatusUpdateEntry[] {
  return CORE_STATUSES.map((status, index) => ({
    status,
    timestamp: index === 0 ? timestamp : null,
  }));
}

export function getSafeNextPath(rawNext: string | null | undefined, fallback = '/reports'): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/reports';
    case 'staff':
      return '/staff/assigned';
    case 'student':
    default:
      return '/reports';
  }
}

export function isPathAllowedForRole(path: string, role: UserRole): boolean {
  const pathname = path.split('?')[0] ?? path;
  if (pathname === '/' || pathname === '/nearby' || pathname.startsWith('/nearby/')) {
    return true;
  }
  if (role === 'admin') {
    return pathname === '/admin' || pathname.startsWith('/admin/');
  }
  if (role === 'staff') {
    return pathname === '/staff' || pathname.startsWith('/staff/');
  }
  return (
    pathname === '/reports' ||
    pathname.startsWith('/reports/') ||
    pathname === '/report' ||
    pathname === '/profile'
  );
}

export function resolvePostSignInPath(role: UserRole, rawNext: string | null | undefined): string {
  const fallback = getRoleHomePath(role);
  const safeNext = getSafeNextPath(rawNext, fallback);
  if (safeNext === '/signin' || safeNext === '/register' || safeNext === '/staff/signin' || safeNext === '/admin/signin') {
    return fallback;
  }
  return isPathAllowedForRole(safeNext, role) ? safeNext : fallback;
}


import type { MaintenanceReport, ReportStatus } from '../types/campusfix';

type ObjectValue = Record<string, unknown>;

function asObject(value: unknown): ObjectValue | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as ObjectValue)
    : null;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asId(value: unknown): string {
  if (typeof value === 'string') return value;
  const object = asObject(value);
  return object ? asString(object._id) || asString(object.id) : '';
}

function asIsoDate(value: unknown): string {
  if (typeof value !== 'string' && !(value instanceof Date)) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function getStatus(value: unknown): ReportStatus {
  const normalized = asString(value).toLowerCase().replace(/[_\s]+/g, ' ');
  const statuses: Record<string, ReportStatus> = {
    submitted: 'Submitted',
    'under review': 'Under review',
    assigned: 'Assigned',
    'in progress': 'In progress',
    resolved: 'Resolved',
    rejected: 'Rejected',
  };
  const status = statuses[normalized];
  if (!status) {
    throw new Error('The server returned a report with an invalid status.');
  }
  return status;
}

function formatRelativeDate(value: string): string {
  if (!value) return 'Date unavailable';
  const difference = Date.now() - new Date(value).getTime();
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 365 * 24 * 60 * 60 * 1000],
    ['month', 30 * 24 * 60 * 60 * 1000],
    ['day', 24 * 60 * 60 * 1000],
    ['hour', 60 * 60 * 1000],
    ['minute', 60 * 1000],
  ];
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, milliseconds] of units) {
    if (Math.abs(difference) >= milliseconds || unit === 'minute') {
      return formatter.format(-Math.round(difference / milliseconds), unit);
    }
  }
  return 'Date unavailable';
}

export function adaptBackendReport(
  value: unknown,
  categoryFallback = ''
): MaintenanceReport {
  const report = asObject(value);
  const id = report ? asId(report._id) || asId(report.id) : '';
  if (!report || !id) {
    throw new Error('The server returned an invalid report.');
  }

  const location = asObject(report.location);
  const categoryValue = asObject(report.category);
  const categoryString = asString(report.category);
  const category =
    asString(categoryValue?.name) ||
    (categoryString && !/^[a-f\d]{24}$/i.test(categoryString) ? categoryString : '') ||
    categoryFallback.trim();
  if (!category) {
    throw new Error('The server returned a report without a category.');
  }
  const description = asString(report.description);
  const title =
    asString(report.title) ||
    (description ? description.split(/[.!?]/)[0]?.trim() : '') ||
    `${category} issue`;
  const submittedAt = asIsoDate(report.createdAt);
  const updatedAt = asIsoDate(report.updatedAt) || submittedAt;
  const reporterId = asId(report.reporter);
  if (!reporterId) {
    throw new Error('The server returned a report without an owner.');
  }

  const building = asString(location?.building);
  if (!building) {
    throw new Error('The server returned a report without a building.');
  }
  const roomOrDetail = [asString(location?.area), asString(location?.details)]
    .filter((part, index, parts) => part && parts.indexOf(part) === index)
    .join(' · ');
  const supporters = Array.isArray(report.supporterIds)
    ? report.supporterIds.map(asId).filter(Boolean)
    : [];
  const explicitSupportCount =
    typeof report.meTooCount === 'number' && Number.isFinite(report.meTooCount)
      ? Math.max(0, report.meTooCount)
      : null;
  const mapPinValue = asObject(report.mapPin);
  const mapPin =
    mapPinValue &&
    typeof mapPinValue.x === 'number' &&
    Number.isFinite(mapPinValue.x) &&
    typeof mapPinValue.y === 'number' &&
    Number.isFinite(mapPinValue.y)
      ? { x: mapPinValue.x, y: mapPinValue.y }
      : null;

  return {
    id,
    reference: asString(report.reference) || `CF-${id.slice(-6).toUpperCase()}`,
    ownerId: reporterId,
    category,
    title,
    description,
    building,
    roomOrDetail,
    status: getStatus(report.status),
    submittedAt,
    updatedAt,
    ...(asIsoDate(report.resolvedAt) ? { resolvedAt: asIsoDate(report.resolvedAt) } : {}),
    relativeLabel: formatRelativeDate(submittedAt),
    studentPhotos: [],
    maintenancePhotos: [],
    timeline: [],
    meTooCount: explicitSupportCount ?? supporters.length,
    supportedByUserIds: supporters,
    mapPin,
  };
}

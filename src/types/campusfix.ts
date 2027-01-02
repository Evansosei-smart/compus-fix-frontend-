export type ReportStatus =
  | 'Submitted'
  | 'Under review'
  | 'Assigned'
  | 'In progress'
  | 'Resolved'
  | 'Rejected';

export type UserRole = 'student' | 'staff' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  mustChangePassword?: boolean;
}

export interface AppNotification {
  id: string;
  audience: UserRole;
  userId?: string;
  title: string;
  message: string;
  linkTo: string;
  createdAt: string;
  read: boolean;
}

export interface ReportPhoto {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl?: string;
}

export interface StatusUpdateEntry {
  status: ReportStatus;
  timestamp: string | null;
  publicNote?: string;
}

export interface MaintenanceReport {
  id: string;
  reference: string;
  ownerId: string;
  category: string;
  title: string;
  description: string;
  building: string;
  roomOrDetail: string;
  status: ReportStatus;
  submittedAt: string;
  updatedAt: string;
  resolvedAt?: string;
  relativeLabel: string;
  studentPhotos: ReportPhoto[];
  maintenancePhotos: ReportPhoto[];
  timeline: StatusUpdateEntry[];
  meTooCount: number;
  supportedByUserIds: string[];
  mapPin?: { x: number; y: number } | null;
}

/**
 * Privacy-safe public representation for Nearby reports.
 * Strictly excludes reporter names, emails, or internal priority fields.
 */
export interface PublicReportSummary {
  id: string;
  reference: string;
  category: string;
  title: string;
  building: string;
  roomOrDetail: string;
  status: ReportStatus;
  relativeLabel: string;
  meTooCount: number;
  hasSupported: boolean;
  isOwnReport: boolean;
}

export interface ReportDraft {
  category: string;
  description: string;
  building: string;
  roomOrDetail: string;
  mapPin: { x: number; y: number } | null;
  photos: ReportPhoto[];
}

export interface Department {
  id: string;
  name: string;
  description?: string;
}

export interface RejectedPhotoFile {
  id: string;
  name: string;
  reason: string;
}

export const CORE_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under review',
  'Assigned',
  'In progress',
  'Resolved',
];

export const MAINTENANCE_CATEGORIES: string[] = [
  'Plumbing',
  'Electrical',
  'Lighting',
  'Heating and cooling',
  'Doors and windows',
  'Furniture',
  'Cleaning',
  'Other',
];

export const CAMPUS_BUILDINGS: string[] = [
  'Building A',
  'Building B',
  'Building C',
  'Hall A',
  'Library',
  'Main Walkway',
  'Student Centre',
];

export const PHOTO_RULES = {
  maxCount: 5,
  maxBytes: 10 * 1024 * 1024,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'] as const,
};

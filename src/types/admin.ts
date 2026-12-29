import type { ReportPhoto, ReportStatus, StatusUpdateEntry } from './campusfix';
import type { WorkOrderPriority } from './staff';

export interface AdminReport {
  id: string;
  reference: string;
  title: string;
  category: string;
  description: string;
  status: ReportStatus;
  priority: WorkOrderPriority;
  building: string;
  roomOrDetail: string;
  submittedLabel: string;
  submittedOrder: number; // Lower = newer for deterministic sorting
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  assignmentNote?: string;
  studentPhotos?: ReportPhoto[];
  maintenancePhotos?: ReportPhoto[];
  timeline: StatusUpdateEntry[];
}

export interface AdminStaffMember {
  id: string;
  fullName: string;
  email: string;
  team: string;
  active?: boolean;
}

export interface AdminSettings {
  workspaceName: string;
}

export type AdminSortOption = 'newest' | 'oldest' | 'priority' | 'status' | 'report';

export interface AdminFilterState {
  search: string;
  status: ReportStatus | 'All';
  priority: WorkOrderPriority | 'All';
  location: string; // 'All' or building name
  category?: string; // 'All' or category name
  sort: AdminSortOption;
}

export const STAFF_TEAMS: string[] = [
  'General maintenance',
  'Electrical',
  'Plumbing',
  'HVAC',
  'Carpentry',
  'Cleaning',
];

export interface CreateStaffInput {
  fullName: string;
  email: string;
  team: string;
  temporaryPassword: string;
}

export interface CreateStaffValidationErrors {
  fullName?: string;
  email?: string;
  team?: string;
  temporaryPassword?: string;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  departmentId: string;
  active: boolean;
}

export interface AdminDepartmentItem {
  id: string;
  name: string;
  leadName: string;
  contactEmail: string;
}

export interface AdminAuditEntry {
  id: string;
  actorName: string;
  actorRole: 'admin' | 'staff' | 'student';
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

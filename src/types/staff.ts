import type { ReportPhoto, ReportStatus, StatusUpdateEntry } from './campusfix';

export type WorkOrderPriority = 'High' | 'Medium' | 'Low';

export type AssignmentState = 'awaiting_response' | 'accepted' | 'in_progress' | 'declined' | 'resolved';

export interface StaffWorkOrder {
  id: string;
  reference: string;
  category: string;
  title: string;
  building: string;
  roomOrDetail: string;
  description: string;
  status: ReportStatus;
  priority: WorkOrderPriority;
  assignmentState: AssignmentState;
  assignedLabel: string;
  resolvedLabel?: string;
  resolutionNote?: string;
  internalNote?: string;
  photos: ReportPhoto[];
  resolutionPhotos: ReportPhoto[];
  timeline: StatusUpdateEntry[];
  assignedToUserId: string;
}

export interface StaffQueueBuckets {
  needsResponse: StaffWorkOrder[];
  accepted: StaffWorkOrder[];
  inProgress: StaffWorkOrder[];
  resolved: StaffWorkOrder[];
}

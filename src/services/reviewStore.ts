import type { MaintenanceReport, ReportDraft, User } from '../types/campusfix';
import {
  buildInitialTimeline,
  deriveReportTitle,
  formatNextReference,
  toggleMeTooVote,
} from '../utils/campusfix';

const STORAGE_KEY_USER = 'campusfix_review_user_v1';
const STORAGE_KEY_USERS = 'campusfix_review_users_v1';
const STORAGE_KEY_REPORTS = 'campusfix_review_reports_v1';

interface StoredAccount {
  user: User;
  password: string;
}

export const SAMPLE_STUDENT: User = {
  id: 'student-sam',
  fullName: 'Sam Mensah',
  email: 'sam.mensah@campus.example',
  role: 'student',
};

export const SAMPLE_STAFF: User = {
  id: 'staff-kwame',
  fullName: 'Kwame Asante',
  email: 'kwame.asante@campus.example',
  role: 'staff',
};

export const SAMPLE_ADMIN: User = {
  id: 'admin-1',
  fullName: 'Esi Mensah',
  email: 'admin@campus.example',
  role: 'admin',
};

/**
 * Sample review records matching the supplied CampusFix Student Experience PDF
 * (Pages 2–10). Used strictly when VITE_API_BASE_URL is not configured.
 */
export function createSeedReports(): MaintenanceReport[] {
  return [
    {
      id: 'rep-cf-1042',
      reference: 'CF-1042',
      ownerId: SAMPLE_STUDENT.id,
      category: 'Plumbing',
      title: 'Leaking tap in restroom',
      description: 'The tap in the restroom keeps dripping and water is pooling on the floor.',
      building: 'Building A',
      roomOrDetail: 'Ground floor',
      status: 'Submitted',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Submitted today',
      studentPhotos: [],
      maintenancePhotos: [],
      timeline: buildInitialTimeline('Date and time'),
      meTooCount: 2,
      supportedByUserIds: [],
      mapPin: null,
    },
    {
      id: 'rep-cf-1038',
      reference: 'CF-1038',
      ownerId: SAMPLE_STUDENT.id,
      category: 'Lighting',
      title: 'Flickering light in corridor',
      description: 'The light in the corridor outside the lecture rooms flickers all day and switches off for a few seconds at a time.',
      building: 'Building B',
      roomOrDetail: 'Level 2',
      status: 'In progress',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Updated yesterday',
      studentPhotos: [
        { id: 'ph-1038-1', name: 'corridor-light-1.jpg', size: 420000, type: 'image/jpeg' },
        { id: 'ph-1038-2', name: 'corridor-light-2.jpg', size: 390000, type: 'image/jpeg' },
      ],
      maintenancePhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Date and time' },
        { status: 'Under review', timestamp: 'Date and time' },
        {
          status: 'Assigned',
          timestamp: 'Date and time',
          publicNote: 'A maintenance team member has been assigned.',
        },
        {
          status: 'In progress',
          timestamp: 'Current · Date and time',
          publicNote: 'Work has started.',
        },
        { status: 'Resolved', timestamp: null },
      ],
      meTooCount: 5,
      supportedByUserIds: [],
      mapPin: null,
    },
    {
      id: 'rep-cf-1035',
      reference: 'CF-1035',
      ownerId: SAMPLE_STUDENT.id,
      category: 'Furniture',
      title: 'Broken chair in study room',
      description: 'One of the chairs in Study room 3 has a loose backrest and wobbles when seated.',
      building: 'Library',
      roomOrDetail: 'Study room 3',
      status: 'Assigned',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Updated 2 days ago',
      studentPhotos: [],
      maintenancePhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Date and time' },
        { status: 'Under review', timestamp: 'Date and time' },
        {
          status: 'Assigned',
          timestamp: 'Current · Date and time',
          publicNote: 'A maintenance team member has been assigned.',
        },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
      meTooCount: 3,
      supportedByUserIds: [],
      mapPin: null,
    },
    {
      id: 'rep-cf-1032',
      reference: 'CF-1032',
      ownerId: SAMPLE_STUDENT.id,
      category: 'Heating and cooling',
      title: 'Heater not working',
      description: 'The wall heater in Room 12 does not switch on even when the thermostat is raised.',
      building: 'Hall A',
      roomOrDetail: 'Room 12',
      status: 'Under review',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Updated 3 days ago',
      studentPhotos: [],
      maintenancePhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Date and time' },
        { status: 'Under review', timestamp: 'Current · Date and time' },
        { status: 'Assigned', timestamp: null },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
      meTooCount: 1,
      supportedByUserIds: [],
      mapPin: null,
    },
    {
      id: 'rep-cf-1021',
      reference: 'CF-1021',
      ownerId: SAMPLE_STUDENT.id,
      category: 'Doors and windows',
      title: 'Door will not lock',
      description: 'The entrance door does not lock when it is closed, so it stays open overnight.',
      building: 'Building C',
      roomOrDetail: 'Entrance',
      status: 'Resolved',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      resolvedAt: 'Sample date',
      relativeLabel: 'Resolved last week',
      studentPhotos: [
        { id: 'ph-1021-1', name: 'entrance-door.jpg', size: 510000, type: 'image/jpeg' },
        { id: 'ph-1021-2', name: 'door-latch.jpg', size: 480000, type: 'image/jpeg' },
      ],
      maintenancePhotos: [
        { id: 'ph-1021-m1', name: 'replaced-lock-1.jpg', size: 430000, type: 'image/jpeg' },
        { id: 'ph-1021-m2', name: 'replaced-lock-2.jpg', size: 410000, type: 'image/jpeg' },
      ],
      timeline: [
        { status: 'Submitted', timestamp: 'Date and time' },
        { status: 'Under review', timestamp: 'Date and time' },
        { status: 'Assigned', timestamp: 'Date and time' },
        { status: 'In progress', timestamp: 'Date and time' },
        {
          status: 'Resolved',
          timestamp: 'Date and time',
          publicNote: 'The lock was replaced and tested. The door now locks correctly.',
        },
      ],
      meTooCount: 4,
      supportedByUserIds: [],
      mapPin: null,
    },
    // Public nearby reports owned by other students (strictly anonymized in UI)
    {
      id: 'rep-pub-201',
      reference: 'CF-1041',
      ownerId: 'other-student-1',
      category: 'Doors and windows',
      title: 'Broken window latch',
      description: 'The latch on the east reading window will not close properly.',
      building: 'Library',
      roomOrDetail: 'Level 1',
      status: 'Submitted',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Reported today',
      studentPhotos: [],
      maintenancePhotos: [],
      timeline: buildInitialTimeline('Date and time'),
      meTooCount: 4,
      supportedByUserIds: [],
      mapPin: { x: 64, y: 36 },
    },
    {
      id: 'rep-pub-202',
      reference: 'CF-1039',
      ownerId: 'other-student-2',
      category: 'Plumbing',
      title: 'Blocked drain outside entrance',
      description: 'Water collects around the side entrance drain after rain or cleaning.',
      building: 'Building C',
      roomOrDetail: 'Entrance',
      status: 'Assigned',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Reported yesterday',
      studentPhotos: [],
      maintenancePhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Date and time' },
        { status: 'Under review', timestamp: 'Date and time' },
        {
          status: 'Assigned',
          timestamp: 'Current · Date and time',
          publicNote: 'A maintenance team member has been assigned.',
        },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
      meTooCount: 4,
      supportedByUserIds: [],
      mapPin: { x: 35, y: 68 },
    },
    {
      id: 'rep-pub-203',
      reference: 'CF-1034',
      ownerId: 'other-student-3',
      category: 'Lighting',
      title: 'Light out in stairwell',
      description: 'The stairwell lighting between the ground and first floor is completely dark.',
      building: 'Hall A',
      roomOrDetail: 'Stairwell',
      status: 'In progress',
      submittedAt: 'Sample date',
      updatedAt: 'Sample date',
      relativeLabel: 'Reported 3 days ago',
      studentPhotos: [],
      maintenancePhotos: [],
      timeline: [
        { status: 'Submitted', timestamp: 'Date and time' },
        { status: 'Under review', timestamp: 'Date and time' },
        {
          status: 'Assigned',
          timestamp: 'Date and time',
          publicNote: 'A maintenance team member has been assigned.',
        },
        {
          status: 'In progress',
          timestamp: 'Current · Date and time',
          publicNote: 'Replacement fixture is being fitted.',
        },
        { status: 'Resolved', timestamp: null },
      ],
      meTooCount: 4,
      supportedByUserIds: [],
      mapPin: { x: 52, y: 50 },
    },
  ];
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
    // Ignore storage quota issues gracefully.
  }
}

export function loadReviewAccounts(): StoredAccount[] {
  const existing = readJson<StoredAccount[]>(STORAGE_KEY_USERS, []);
  const defaults: StoredAccount[] = [
    { user: SAMPLE_STUDENT, password: 'password123' },
    { user: SAMPLE_STAFF, password: 'staffpass123' },
    { user: SAMPLE_ADMIN, password: 'adminpass123' },
  ];
  if (existing.length === 0) {
    writeJson(STORAGE_KEY_USERS, defaults);
    return defaults;
  }
  let changed = false;
  const merged = [...existing];
  for (const def of defaults) {
    const exists = merged.some(
      (acc) => acc.user.email.toLowerCase() === def.user.email.toLowerCase()
    );
    if (!exists) {
      merged.push(def);
      changed = true;
    }
  }
  if (changed) {
    writeJson(STORAGE_KEY_USERS, merged);
  }
  return merged;
}

export function loadCurrentReviewUser(): User | null {
  return readJson<User | null>(STORAGE_KEY_USER, null);
}

export function saveCurrentReviewUser(user: User | null): void {
  if (!user) {
    try {
      localStorage.removeItem(STORAGE_KEY_USER);
    } catch {
      // Ignore
    }
    return;
  }
  writeJson(STORAGE_KEY_USER, user);
}

export function registerReviewAccount(fullName: string, email: string, password: string): User {
  const accounts = loadReviewAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = accounts.find((acc) => acc.user.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists.');
  }
  const newUser: User = {
    id: `student-${Date.now()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    role: 'student',
  };
  writeJson(STORAGE_KEY_USERS, [...accounts, { user: newUser, password }]);
  saveCurrentReviewUser(newUser);
  return newUser;
}

export function registerStaffReviewAccount(
  id: string,
  fullName: string,
  email: string,
  password: string
): User {
  const accounts = loadReviewAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = accounts.find((acc) => acc.user.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw new Error('A staff account with this work email already exists.');
  }
  const newStaffUser: User = {
    id,
    fullName: fullName.trim(),
    email: normalizedEmail,
    role: 'staff',
    mustChangePassword: true,
  };
  writeJson(STORAGE_KEY_USERS, [...accounts, { user: newStaffUser, password }]);
  return newStaffUser;
}

export function changeReviewPassword(userId: string, newPassword: string): User {
  const accounts = loadReviewAccounts();
  const idx = accounts.findIndex((acc) => acc.user.id === userId);
  if (idx === -1) {
    throw new Error('Could not find this account in local review storage.');
  }
  const trimmed = newPassword.trim();
  if (trimmed.length < 8) {
    throw new Error('Choose a new password with at least 8 characters.');
  }
  if (accounts[idx].password === trimmed) {
    throw new Error('Your new password must be different from your temporary password.');
  }
  const updatedUser: User = {
    ...accounts[idx].user,
    mustChangePassword: false,
  };
  const nextAccounts = [...accounts];
  nextAccounts[idx] = { user: updatedUser, password: trimmed };
  writeJson(STORAGE_KEY_USERS, nextAccounts);
  const current = loadCurrentReviewUser();
  if (current && current.id === userId) {
    saveCurrentReviewUser(updatedUser);
  }
  return updatedUser;
}

export function updateReviewDisplayName(userId: string, fullName: string): User {
  const trimmed = fullName.trim();
  if (trimmed.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  const accounts = loadReviewAccounts();
  const idx = accounts.findIndex((acc) => acc.user.id === userId);
  if (idx === -1) {
    throw new Error('Could not find this account in local review storage.');
  }
  const updatedUser: User = {
    ...accounts[idx].user,
    fullName: trimmed,
  };
  const nextAccounts = [...accounts];
  nextAccounts[idx] = { ...accounts[idx], user: updatedUser };
  writeJson(STORAGE_KEY_USERS, nextAccounts);
  const current = loadCurrentReviewUser();
  if (current && current.id === userId) {
    saveCurrentReviewUser(updatedUser);
  }
  return updatedUser;
}

export function requestReviewPasswordReset(email: string): {
  exists: boolean;
  message: string;
} {
  const accounts = loadReviewAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  const exists = accounts.some((acc) => acc.user.email.toLowerCase() === normalizedEmail);
  return {
    exists,
    message:
      'If an account matches that email, a reset link would be sent once the backend email service (POST /api/auth/forgot-password) is connected.',
  };
}

export function loginReviewAccount(email: string, password: string): User {
  const accounts = loadReviewAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  const match = accounts.find(
    (acc) => acc.user.email.toLowerCase() === normalizedEmail && acc.password === password
  );
  if (!match) {
    throw new Error('We could not sign you in. Check your email and password and try again.');
  }
  saveCurrentReviewUser(match.user);
  return match.user;
}

export function loadReviewReports(): MaintenanceReport[] {
  const existing = readJson<MaintenanceReport[]>(STORAGE_KEY_REPORTS, []);
  if (existing.length > 0) return existing;
  const seeded = createSeedReports();
  writeJson(STORAGE_KEY_REPORTS, seeded);
  return seeded;
}

export function saveReviewReports(reports: MaintenanceReport[]): void {
  writeJson(STORAGE_KEY_REPORTS, reports);
}

export function createReviewReport(draft: ReportDraft, user: User): MaintenanceReport {
  const current = loadReviewReports();
  const adminRefs = readJson<Array<{ reference?: string }>>('campusfix_review_admin_reports_v1', [])
    .map((r) => r.reference)
    .filter((r): r is string => Boolean(r));
  const staffRefs = readJson<Array<{ reference?: string }>>('campusfix_review_staff_orders_v1', [])
    .map((r) => r.reference)
    .filter((r): r is string => Boolean(r));
  const reference = formatNextReference([
    ...current.map((r) => r.reference),
    ...adminRefs,
    ...staffRefs,
    'CF-1048',
  ]);
  const nowLabel = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const newReport: MaintenanceReport = {
    id: `rep-${reference.toLowerCase()}-${Date.now()}`,
    reference,
    ownerId: user.id,
    category: draft.category,
    title: deriveReportTitle(draft.description, draft.category),
    description: draft.description.trim(),
    building: draft.building,
    roomOrDetail: draft.roomOrDetail.trim(),
    status: 'Submitted',
    submittedAt: nowLabel,
    updatedAt: nowLabel,
    relativeLabel: 'Submitted today',
    studentPhotos: draft.photos,
    maintenancePhotos: [],
    timeline: buildInitialTimeline(`Current · ${nowLabel}`),
    meTooCount: 0,
    supportedByUserIds: [],
    mapPin: draft.mapPin,
  };

  saveReviewReports([newReport, ...current]);
  return newReport;
}

export function toggleReviewReportMeToo(reportId: string, userId: string | null) {
  const current = loadReviewReports();
  const target = current.find((r) => r.id === reportId);
  if (!target) {
    return { ok: false as const, reason: 'not_found' as const };
  }
  const result = toggleMeTooVote(target, userId);
  if (!result.ok) {
    return result;
  }
  const next = current.map((item) => (item.id === reportId ? result.report : item));
  saveReviewReports(next);
  return result;
}

export function updateReviewReport(
  reportId: string,
  userId: string,
  patch: { description: string; building: string; roomOrDetail: string }
): MaintenanceReport {
  const current = loadReviewReports();
  const target = current.find((r) => r.id === reportId);
  if (!target) {
    throw new Error('Report not found.');
  }
  if (target.ownerId !== userId) {
    throw new Error('You can only edit your own reports.');
  }
  if (target.status !== 'Submitted') {
    throw new Error('Only reports with status "Submitted" can be edited.');
  }
  const description = patch.description.trim();
  const building = patch.building.trim();
  const roomOrDetail = patch.roomOrDetail.trim();
  if (description.length < 10) {
    throw new Error('Please describe the problem in at least 10 characters.');
  }
  if (!building || !roomOrDetail) {
    throw new Error('Building and room or detail are required.');
  }
  const nowLabel = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());

  const updated: MaintenanceReport = {
    ...target,
    title: deriveReportTitle(description, target.category),
    description,
    building,
    roomOrDetail,
    updatedAt: nowLabel,
    relativeLabel: 'Edited just now',
  };
  saveReviewReports(current.map((item) => (item.id === reportId ? updated : item)));
  return updated;
}

export function deleteReviewReport(reportId: string, userId: string): void {
  const current = loadReviewReports();
  const target = current.find((r) => r.id === reportId);
  if (!target) {
    throw new Error('Report not found.');
  }
  if (target.ownerId !== userId) {
    throw new Error('You can only withdraw your own reports.');
  }
  if (target.status !== 'Submitted') {
    throw new Error('Only reports with status "Submitted" can be withdrawn.');
  }
  saveReviewReports(current.filter((item) => item.id !== reportId));
}

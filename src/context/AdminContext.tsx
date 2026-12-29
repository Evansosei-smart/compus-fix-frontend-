import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CAMPUS_BUILDINGS, MAINTENANCE_CATEGORIES, type ReportStatus } from '../types/campusfix';
import type {
  AdminAuditEntry,
  AdminCategoryItem,
  AdminDepartmentItem,
  AdminReport,
  AdminSettings,
  AdminStaffMember,
  CreateStaffInput,
} from '../types/admin';
import {
  assignAdminReport,
  bulkAssignAdminReports,
  bulkUpdateAdminReportStatus,
  updateAdminReportStatus,
} from '../utils/admin';
import { registerStaffReviewAccount, SAMPLE_STAFF } from '../services/reviewStore';
import {
  REVIEW_KEYS,
  SYNC_EVENT_NAME,
  syncAdminReportAssigned,
  syncAdminReportStatusChanged,
} from '../services/reviewSync';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationsContext';

const STORAGE_KEY_ADMIN_REPORTS = 'campusfix_review_admin_reports_v1';
const STORAGE_KEY_ADMIN_STAFF = 'campusfix_review_admin_staff_v1';
const STORAGE_KEY_ADMIN_SETTINGS = 'campusfix_review_admin_settings_v1';
const STORAGE_KEY_ADMIN_CATEGORIES = 'campusfix_review_admin_categories_v1';
const STORAGE_KEY_ADMIN_DEPARTMENTS = 'campusfix_review_admin_departments_v1';
const STORAGE_KEY_ADMIN_AUDIT = 'campusfix_review_admin_audit_v1';

export function createSeedAdminStaff(): AdminStaffMember[] {
  return [
    {
      id: SAMPLE_STAFF.id,
      fullName: SAMPLE_STAFF.fullName,
      email: SAMPLE_STAFF.email,
      team: 'General maintenance',
      active: true,
    },
    {
      id: 'staff-morgan',
      fullName: 'Morgan Ellis',
      email: 'morgan.ellis@campus.example',
      team: 'General maintenance',
      active: true,
    },
    {
      id: 'staff-jordan',
      fullName: 'Jordan Patel',
      email: 'jordan.patel@campus.example',
      team: 'Electrical',
      active: true,
    },
    {
      id: 'staff-alex',
      fullName: 'Alex Rivera',
      email: 'alex.rivera@campus.example',
      team: 'Plumbing',
      active: true,
    },
  ];
}

export function createSeedAdminDepartments(): AdminDepartmentItem[] {
  return [
    {
      id: 'dept-general',
      name: 'General maintenance',
      leadName: 'Morgan Ellis',
      contactEmail: 'general.maint@campus.example',
    },
    {
      id: 'dept-plumbing',
      name: 'Plumbing',
      leadName: 'Alex Rivera',
      contactEmail: 'plumbing@campus.example',
    },
    {
      id: 'dept-electrical',
      name: 'Electrical',
      leadName: 'Jordan Patel',
      contactEmail: 'electrical@campus.example',
    },
    {
      id: 'dept-hvac',
      name: 'HVAC',
      leadName: 'Kofi Mensah',
      contactEmail: 'hvac@campus.example',
    },
    {
      id: 'dept-carpentry',
      name: 'Carpentry',
      leadName: 'Ama Boateng',
      contactEmail: 'carpentry@campus.example',
    },
    {
      id: 'dept-cleaning',
      name: 'Cleaning',
      leadName: 'Efua Osei',
      contactEmail: 'cleaning@campus.example',
    },
  ];
}

export function createSeedAdminCategories(): AdminCategoryItem[] {
  const deptMap: Record<string, string> = {
    Plumbing: 'dept-plumbing',
    Electrical: 'dept-electrical',
    Lighting: 'dept-electrical',
    'Heating and cooling': 'dept-hvac',
    'Doors and windows': 'dept-carpentry',
    Furniture: 'dept-carpentry',
    Cleaning: 'dept-cleaning',
    Other: 'dept-general',
  };
  return MAINTENANCE_CATEGORIES.map((name, idx) => ({
    id: `cat-${idx + 1}`,
    name,
    departmentId: deptMap[name] ?? 'dept-general',
    active: true,
  }));
}

export function createSeedAuditLog(): AdminAuditEntry[] {
  return [
    {
      id: 'aud-1',
      actorName: 'Esi Mensah',
      actorRole: 'admin',
      action: 'Assigned report',
      target: 'CF-1042',
      details: 'Assigned to Alex Rivera (Plumbing).',
      timestamp: 'Yesterday',
    },
    {
      id: 'aud-2',
      actorName: 'Jordan Patel',
      actorRole: 'staff',
      action: 'Updated status',
      target: 'CF-1040',
      details: 'Moved status to In progress.',
      timestamp: 'Yesterday',
    },
    {
      id: 'aud-3',
      actorName: 'Esi Mensah',
      actorRole: 'admin',
      action: 'Assigned report',
      target: 'CF-1039',
      details: 'Assigned to Morgan Ellis (General maintenance).',
      timestamp: '2 days ago',
    },
  ];
}

export function createSeedAdminReports(): AdminReport[] {
  return [
    {
      id: 'adm-cf-1048',
      reference: 'CF-1048',
      title: 'Loose stair handrail',
      category: 'Other',
      description: 'The handrail along the stairs to Level 1 feels loose when gripped.',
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
      id: 'adm-cf-1042',
      reference: 'CF-1042',
      title: 'Leaking tap in restroom',
      category: 'Plumbing',
      description: 'The tap in the restroom keeps dripping and water is pooling on the floor.',
      status: 'Assigned',
      priority: 'High',
      building: 'Building A',
      roomOrDetail: 'Ground floor',
      submittedLabel: '2 days ago',
      submittedOrder: 2,
      assignedStaffId: 'staff-alex',
      assignedStaffName: 'Alex Rivera',
      assignmentNote: 'Check shut-off valve under the sink before replacing washer.',
      timeline: [
        { status: 'Submitted', timestamp: '2 days ago' },
        { status: 'Under review', timestamp: '2 days ago' },
        {
          status: 'Assigned',
          timestamp: 'Yesterday',
          publicNote: 'Assigned to Alex Rivera.',
        },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
    },
    {
      id: 'adm-cf-1040',
      reference: 'CF-1040',
      title: 'Flickering light in corridor',
      category: 'Lighting',
      description: 'The corridor light flickers and switches off for a few seconds at a time.',
      status: 'In progress',
      priority: 'High',
      building: 'Building B',
      roomOrDetail: 'Level 2',
      submittedLabel: '3 days ago',
      submittedOrder: 3,
      assignedStaffId: 'staff-jordan',
      assignedStaffName: 'Jordan Patel',
      timeline: [
        { status: 'Submitted', timestamp: '3 days ago' },
        { status: 'Under review', timestamp: '2 days ago' },
        { status: 'Assigned', timestamp: '2 days ago' },
        {
          status: 'In progress',
          timestamp: 'Yesterday',
          publicNote: 'Work has started.',
        },
        { status: 'Resolved', timestamp: null },
      ],
    },
    {
      id: 'adm-cf-1039',
      reference: 'CF-1039',
      title: 'Broken chair in study room',
      category: 'Furniture',
      description: 'One of the chairs in Study room 3 has a loose backrest and wobbles.',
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
        {
          status: 'Assigned',
          timestamp: 'Yesterday',
          publicNote: 'Assigned to Morgan Ellis.',
        },
        { status: 'In progress', timestamp: null },
        { status: 'Resolved', timestamp: null },
      ],
    },
    {
      id: 'adm-cf-1038',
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
}

const DEFAULT_SETTINGS: AdminSettings = {
  workspaceName: 'CampusFix',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

function formatNowTimestamp(): string {
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
  return `Today, ${time}`;
}

interface AdminContextValue {
  reports: AdminReport[];
  staff: AdminStaffMember[];
  settings: AdminSettings;
  categories: AdminCategoryItem[];
  departments: AdminDepartmentItem[];
  buildings: string[];
  auditLog: AdminAuditEntry[];
  assignReport: (reportId: string, staffId: string, note: string) => void;
  updateReportStatus: (reportId: string, status: ReportStatus, publicUpdate: string) => void;
  bulkAssignReports: (reportIds: string[], staffId: string) => void;
  bulkUpdateStatus: (reportIds: string[], status: ReportStatus) => void;
  createStaffMember: (input: CreateStaffInput) => AdminStaffMember;
  updateStaffTeam: (id: string, team: string) => void;
  setStaffActive: (id: string, active: boolean) => void;
  updateSettings: (next: AdminSettings) => void;
  addBuilding: (name: string) => void;
  removeBuilding: (name: string) => void;
  createCategory: (name: string, departmentId: string) => void;
  updateCategory: (id: string, patch: Partial<Omit<AdminCategoryItem, 'id'>>) => void;
  deleteCategory: (id: string) => void;
  createDepartment: (input: Omit<AdminDepartmentItem, 'id'>) => void;
  updateDepartment: (id: string, patch: Partial<Omit<AdminDepartmentItem, 'id'>>) => void;
  deleteDepartment: (id: string) => void;
  recordAuditEntry: (action: string, target: string, details: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pushNotification } = useNotifications();

  const [reports, setReports] = useState<AdminReport[]>(() => {
    const stored = readStorage<AdminReport[]>(STORAGE_KEY_ADMIN_REPORTS, []);
    if (stored.length > 0) return stored;
    const seeded = createSeedAdminReports();
    writeStorage(STORAGE_KEY_ADMIN_REPORTS, seeded);
    return seeded;
  });

  const [staff, setStaff] = useState<AdminStaffMember[]>(() => {
    const stored = readStorage<AdminStaffMember[]>(STORAGE_KEY_ADMIN_STAFF, []);
    if (stored.length > 0) {
      const normalized = stored.map((member) => ({
        ...member,
        active: member.active ?? true,
      }));
      if (!normalized.some((member) => member.id === SAMPLE_STAFF.id)) {
        const withSample: AdminStaffMember[] = [
          {
            id: SAMPLE_STAFF.id,
            fullName: SAMPLE_STAFF.fullName,
            email: SAMPLE_STAFF.email,
            team: 'General maintenance',
            active: true,
          },
          ...normalized,
        ];
        writeStorage(STORAGE_KEY_ADMIN_STAFF, withSample);
        return withSample;
      }
      return normalized;
    }
    const seeded = createSeedAdminStaff();
    writeStorage(STORAGE_KEY_ADMIN_STAFF, seeded);
    return seeded;
  });

  const [settings, setSettings] = useState<AdminSettings>(() => {
    const stored = readStorage<AdminSettings | null>(STORAGE_KEY_ADMIN_SETTINGS, null);
    if (stored && stored.workspaceName?.trim()) return stored;
    writeStorage(STORAGE_KEY_ADMIN_SETTINGS, DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  });

  const [departments, setDepartments] = useState<AdminDepartmentItem[]>(() => {
    const stored = readStorage<AdminDepartmentItem[]>(STORAGE_KEY_ADMIN_DEPARTMENTS, []);
    if (stored.length > 0) return stored;
    const seeded = createSeedAdminDepartments();
    writeStorage(STORAGE_KEY_ADMIN_DEPARTMENTS, seeded);
    return seeded;
  });

  const [categories, setCategories] = useState<AdminCategoryItem[]>(() => {
    const stored = readStorage<AdminCategoryItem[]>(STORAGE_KEY_ADMIN_CATEGORIES, []);
    if (stored.length > 0) return stored;
    const seeded = createSeedAdminCategories();
    writeStorage(STORAGE_KEY_ADMIN_CATEGORIES, seeded);
    return seeded;
  });

  const [auditLog, setAuditLog] = useState<AdminAuditEntry[]>(() => {
    const stored = readStorage<AdminAuditEntry[]>(STORAGE_KEY_ADMIN_AUDIT, []);
    if (stored.length > 0) return stored;
    const seeded = createSeedAuditLog();
    writeStorage(STORAGE_KEY_ADMIN_AUDIT, seeded);
    return seeded;
  });

  const [buildings, setBuildings] = useState<string[]>(() => {
    const stored = readStorage<string[]>(REVIEW_KEYS.adminBuildings, []);
    if (stored.length > 0) return stored;
    writeStorage(REVIEW_KEYS.adminBuildings, CAMPUS_BUILDINGS);
    return CAMPUS_BUILDINGS;
  });

  useEffect(() => {
    writeStorage(STORAGE_KEY_ADMIN_REPORTS, reports);
  }, [reports]);

  useEffect(() => {
    writeStorage(STORAGE_KEY_ADMIN_STAFF, staff);
  }, [staff]);

  useEffect(() => {
    writeStorage(STORAGE_KEY_ADMIN_SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    writeStorage(STORAGE_KEY_ADMIN_DEPARTMENTS, departments);
  }, [departments]);

  useEffect(() => {
    writeStorage(STORAGE_KEY_ADMIN_CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    writeStorage(STORAGE_KEY_ADMIN_AUDIT, auditLog);
  }, [auditLog]);

  useEffect(() => {
    writeStorage(REVIEW_KEYS.adminBuildings, buildings);
  }, [buildings]);

  useEffect(() => {
    const reloadFromStorage = (isReset: boolean) => {
      if (isReset) {
        setReports(createSeedAdminReports());
        setStaff(createSeedAdminStaff());
        setSettings(DEFAULT_SETTINGS);
        setDepartments(createSeedAdminDepartments());
        setCategories(createSeedAdminCategories());
        setAuditLog(createSeedAuditLog());
        setBuildings(CAMPUS_BUILDINGS);
        return;
      }
      const latestReports = readStorage<AdminReport[]>(STORAGE_KEY_ADMIN_REPORTS, []);
      if (latestReports.length > 0) setReports(latestReports);
    };
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{ source?: string }>;
      if (custom.detail?.source === 'admin') return;
      reloadFromStorage(custom.detail?.source === 'reset');
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null) {
        reloadFromStorage(true);
      } else if (event.key === STORAGE_KEY_ADMIN_REPORTS) {
        reloadFromStorage(false);
      }
    };
    window.addEventListener(SYNC_EVENT_NAME, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT_NAME, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const recordAuditEntry = useCallback(
    (action: string, target: string, details: string) => {
      const entry: AdminAuditEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actorName: user?.fullName || 'Administrator',
        actorRole: user?.role || 'admin',
        action,
        target,
        details,
        timestamp: formatNowTimestamp(),
      };
      setAuditLog((prev) => [entry, ...prev].slice(0, 120));
    },
    [user]
  );

  const assignReport = useCallback(
    (reportId: string, staffId: string, note: string) => {
      const targetStaff = staff.find((member) => member.id === staffId);
      const targetReport = reports.find((report) => report.id === reportId);
      if (!targetStaff || !targetReport) return;

      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId
            ? assignAdminReport(report, targetStaff, note, 'Today')
            : report
        )
      );
      syncAdminReportAssigned(targetReport, targetStaff, note);
      recordAuditEntry(
        'Assigned report',
        targetReport.reference,
        `Assigned to ${targetStaff.fullName} (${targetStaff.team})${note.trim() ? ` — ${note.trim()}` : ''}.`
      );
      pushNotification({
        audience: 'staff',
        title: `Assigned ${targetReport.reference}`,
        message: `${targetReport.title} at ${targetReport.building} was assigned to ${targetStaff.fullName}.`,
        linkTo: '/staff/assigned',
      });
      pushNotification({
        audience: 'student',
        title: `Report ${targetReport.reference} assigned`,
        message: `A maintenance team member has been assigned to your ${targetReport.category.toLowerCase()} report.`,
        linkTo: '/reports',
      });
    },
    [pushNotification, recordAuditEntry, reports, staff]
  );

  const updateReportStatus = useCallback(
    (reportId: string, status: ReportStatus, publicUpdate: string) => {
      const targetReport = reports.find((report) => report.id === reportId);
      if (!targetReport) return;

      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId
            ? updateAdminReportStatus(report, status, publicUpdate, 'Today')
            : report
        )
      );
      syncAdminReportStatusChanged(targetReport.reference, status, publicUpdate);
      recordAuditEntry(
        'Updated status',
        targetReport.reference,
        `Changed status from ${targetReport.status} to ${status}${publicUpdate.trim() ? ` — "${publicUpdate.trim()}"` : ''}.`
      );
      pushNotification({
        audience: 'student',
        title: `Report ${targetReport.reference} is now ${status}`,
        message:
          publicUpdate.trim() ||
          `Status for ${targetReport.title} (${targetReport.building}) updated to ${status}.`,
        linkTo: '/reports',
      });
    },
    [pushNotification, recordAuditEntry, reports]
  );

  const bulkAssignReports = useCallback(
    (reportIds: string[], staffId: string) => {
      const targetStaff = staff.find((member) => member.id === staffId);
      if (!targetStaff || reportIds.length === 0) return;

      const selectedReports = reports.filter((r) => reportIds.includes(r.id));
      const selectedRefs = selectedReports.map((r) => r.reference);
      setReports((prev) => bulkAssignAdminReports(prev, reportIds, targetStaff, 'Today'));

      for (const report of selectedReports) {
        syncAdminReportAssigned(report, targetStaff, '');
        recordAuditEntry(
          'Bulk assigned report',
          report.reference,
          `Assigned to ${targetStaff.fullName} (${targetStaff.team}).`
        );
      }
      pushNotification({
        audience: 'staff',
        title: `${selectedRefs.length} reports assigned`,
        message: `${selectedRefs.join(', ')} assigned to ${targetStaff.fullName}.`,
        linkTo: '/staff/assigned',
      });
    },
    [pushNotification, recordAuditEntry, reports, staff]
  );

  const bulkUpdateStatus = useCallback(
    (reportIds: string[], status: ReportStatus) => {
      if (reportIds.length === 0) return;

      const selectedRefs = reports
        .filter((r) => reportIds.includes(r.id))
        .map((r) => r.reference);
      setReports((prev) => bulkUpdateAdminReportStatus(prev, reportIds, status, 'Today'));

      for (const ref of selectedRefs) {
        syncAdminReportStatusChanged(ref, status, '');
        recordAuditEntry(
          'Bulk status update',
          ref,
          `Updated status to ${status}.`
        );
      }
      pushNotification({
        audience: 'student',
        title: `${selectedRefs.length} report updates`,
        message: `Reports ${selectedRefs.join(', ')} were updated to ${status}.`,
        linkTo: '/reports',
      });
    },
    [pushNotification, recordAuditEntry, reports]
  );

  const createStaffMember = useCallback(
    (input: CreateStaffInput): AdminStaffMember => {
      const newId = `staff-${Date.now()}`;
      const normalizedEmail = input.email.trim().toLowerCase();
      const trimmedName = input.fullName.trim();

      registerStaffReviewAccount(newId, trimmedName, normalizedEmail, input.temporaryPassword);

      const newMember: AdminStaffMember = {
        id: newId,
        fullName: trimmedName,
        email: normalizedEmail,
        team: input.team,
        active: true,
      };

      setStaff((prev) => [...prev, newMember]);
      recordAuditEntry(
        'Created staff account',
        newMember.fullName,
        `Added to ${newMember.team} team (${newMember.email}). Password change required on first sign-in.`
      );
      return newMember;
    },
    [recordAuditEntry]
  );

  const updateStaffTeam = useCallback(
    (id: string, team: string) => {
      const target = staff.find((member) => member.id === id);
      if (!target) return;
      setStaff((prev) =>
        prev.map((member) => (member.id === id ? { ...member, team } : member))
      );
      recordAuditEntry(
        'Updated staff team',
        target.fullName,
        `Changed team from ${target.team} to ${team}.`
      );
    },
    [recordAuditEntry, staff]
  );

  const setStaffActive = useCallback(
    (id: string, active: boolean) => {
      const target = staff.find((member) => member.id === id);
      if (!target) return;
      setStaff((prev) =>
        prev.map((member) => (member.id === id ? { ...member, active } : member))
      );
      recordAuditEntry(
        active ? 'Reactivated staff' : 'Deactivated staff',
        target.fullName,
        `${target.fullName} was marked ${active ? 'active' : 'inactive'}.`
      );
    },
    [recordAuditEntry, staff]
  );

  const updateSettings = useCallback(
    (next: AdminSettings) => {
      const cleanedName = next.workspaceName.trim() || 'CampusFix';
      setSettings({ workspaceName: cleanedName });
      recordAuditEntry('Updated settings', 'Workspace', `Workspace name set to "${cleanedName}".`);
    },
    [recordAuditEntry]
  );

  const addBuilding = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      if (buildings.some((b) => b.toLowerCase() === trimmed.toLowerCase())) return;
      setBuildings((prev) => [...prev, trimmed]);
      recordAuditEntry('Added building', trimmed, 'Added campus building to report location list.');
    },
    [buildings, recordAuditEntry]
  );

  const removeBuilding = useCallback(
    (name: string) => {
      setBuildings((prev) => prev.filter((b) => b !== name));
      recordAuditEntry('Removed building', name, 'Removed campus building from report location list.');
    },
    [recordAuditEntry]
  );

  const createCategory = useCallback(
    (name: string, departmentId: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const item: AdminCategoryItem = {
        id: `cat-${Date.now()}`,
        name: trimmed,
        departmentId,
        active: true,
      };
      setCategories((prev) => [...prev, item]);
      recordAuditEntry('Created category', trimmed, 'Added new maintenance category.');
    },
    [recordAuditEntry]
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<Omit<AdminCategoryItem, 'id'>>) => {
      setCategories((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
      const target = categories.find((c) => c.id === id);
      if (target) {
        recordAuditEntry(
          'Updated category',
          patch.name ?? target.name,
          patch.active !== undefined
            ? `Set status to ${patch.active ? 'active' : 'inactive'}.`
            : 'Updated category mapping.'
        );
      }
    },
    [categories, recordAuditEntry]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const target = categories.find((c) => c.id === id);
      setCategories((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        recordAuditEntry('Deleted category', target.name, 'Removed maintenance category.');
      }
    },
    [categories, recordAuditEntry]
  );

  const createDepartment = useCallback(
    (input: Omit<AdminDepartmentItem, 'id'>) => {
      const item: AdminDepartmentItem = {
        id: `dept-${Date.now()}`,
        name: input.name.trim(),
        leadName: input.leadName.trim(),
        contactEmail: input.contactEmail.trim().toLowerCase(),
      };
      setDepartments((prev) => [...prev, item]);
      recordAuditEntry('Created department', item.name, `Lead: ${item.leadName}.`);
    },
    [recordAuditEntry]
  );

  const updateDepartment = useCallback(
    (id: string, patch: Partial<Omit<AdminDepartmentItem, 'id'>>) => {
      setDepartments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
      const target = departments.find((d) => d.id === id);
      if (target) {
        recordAuditEntry('Updated department', patch.name ?? target.name, 'Updated department details.');
      }
    },
    [departments, recordAuditEntry]
  );

  const deleteDepartment = useCallback(
    (id: string) => {
      const target = departments.find((d) => d.id === id);
      setDepartments((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        recordAuditEntry('Deleted department', target.name, 'Removed campus department.');
      }
    },
    [departments, recordAuditEntry]
  );

  const value = useMemo(
    () => ({
      reports,
      staff,
      settings,
      categories,
      departments,
      buildings,
      auditLog,
      assignReport,
      updateReportStatus,
      bulkAssignReports,
      bulkUpdateStatus,
      createStaffMember,
      updateStaffTeam,
      setStaffActive,
      updateSettings,
      addBuilding,
      removeBuilding,
      createCategory,
      updateCategory,
      deleteCategory,
      createDepartment,
      updateDepartment,
      deleteDepartment,
      recordAuditEntry,
    }),
    [
      reports,
      staff,
      settings,
      categories,
      departments,
      buildings,
      auditLog,
      assignReport,
      updateReportStatus,
      bulkAssignReports,
      bulkUpdateStatus,
      createStaffMember,
      updateStaffTeam,
      setStaffActive,
      updateSettings,
      addBuilding,
      removeBuilding,
      createCategory,
      updateCategory,
      deleteCategory,
      createDepartment,
      updateDepartment,
      deleteDepartment,
      recordAuditEntry,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return ctx;
}

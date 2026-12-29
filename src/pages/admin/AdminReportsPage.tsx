import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpDown,
  ChevronDown,
  Download,
  MoreHorizontal,
  Printer,
  Rows3,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  AdminReportDrawer,
  type AdminDrawerMode,
} from '../../components/admin/AdminReportDrawer';
import { PriorityIndicator } from '../../components/common/PriorityIndicator';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AdminShell } from '../../components/layout/AdminShell';
import {
  AnimatedInlineMessage,
  BACKDROP_MOTION,
  DROPDOWN_MOTION,
  MODAL_MOTION,
} from '../../components/motion/MotionPrimitives';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { useSearchShortcut } from '../../hooks/useSearchShortcut';
import { CORE_STATUSES, type ReportStatus } from '../../types/campusfix';
import type { AdminReport, AdminSortOption } from '../../types/admin';
import type { WorkOrderPriority } from '../../types/staff';
import {
  exportAdminReportsCsv,
  filterAndSortAdminReports,
  getUniqueReportCategories,
  getUniqueReportLocations,
} from '../../utils/admin';

const DENSITY_STORAGE_KEY = 'campusfix_admin_table_density_v1';
type TableDensity = 'comfortable' | 'compact';

const PRIORITIES: WorkOrderPriority[] = ['High', 'Medium', 'Low'];

const SORT_LABELS: Record<AdminSortOption, string> = {
  newest: 'Newest',
  oldest: 'Oldest',
  priority: 'Priority',
  status: 'Status',
  report: 'Report A–Z',
};

/**
 * Admin Reports screen matching Figma PDF 3:
 * - Desktop (Page 2): full data table with checkboxes, sortable headers, row actions menu
 * - Tablet (Page 10): 2-column card grid + compact filters bar
 * - Mobile (Page 18): 1-column card stack + Filters drawer
 */
export function AdminReportsPage() {
  const {
    reports,
    staff,
    assignReport,
    updateReportStatus,
    bulkAssignReports,
    bulkUpdateStatus,
  } = useAdmin();
  const { isLiveBackend } = useAuth();
  const [bulkStaffId, setBulkStaffId] = useState('');
  const [bulkStatus, setBulkStatus] = useState<ReportStatus | ''>('');

  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status');
  const initialPriority = searchParams.get('priority');
  const initialLocation = searchParams.get('location');
  const initialCategory = searchParams.get('category');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>(() =>
    initialStatus && (CORE_STATUSES as string[]).includes(initialStatus)
      ? (initialStatus as ReportStatus)
      : 'All'
  );
  const [priorityFilter, setPriorityFilter] = useState<WorkOrderPriority | 'All'>(() =>
    initialPriority && (PRIORITIES as string[]).includes(initialPriority)
      ? (initialPriority as WorkOrderPriority)
      : 'All'
  );
  const [locationFilter, setLocationFilter] = useState<string>(() => initialLocation || 'All');
  const [categoryFilter, setCategoryFilter] = useState<string>(() => initialCategory || 'All');
  const [sort, setSort] = useState<AdminSortOption>('newest');

  // Re-sync filters when navigating between Overview drill-down links while mounted
  useEffect(() => {
    const pStatus = searchParams.get('status');
    const pPriority = searchParams.get('priority');
    const pLocation = searchParams.get('location');
    const pCategory = searchParams.get('category');
    if (pStatus && (CORE_STATUSES as string[]).includes(pStatus)) {
      setStatusFilter(pStatus as ReportStatus);
    }
    if (pPriority && (PRIORITIES as string[]).includes(pPriority)) {
      setPriorityFilter(pPriority as WorkOrderPriority);
    }
    if (pLocation) {
      setLocationFilter(pLocation);
    }
    if (pCategory) {
      setCategoryFilter(pCategory);
    }
  }, [searchParams]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openRowMenuId, setOpenRowMenuId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [drawerMode, setDrawerMode] = useState<AdminDrawerMode>('detail');
  const [toast, setToast] = useState<string | null>(null);
  const [density, setDensity] = useState<TableDensity>(() => {
    try {
      const saved = localStorage.getItem(DENSITY_STORAGE_KEY);
      return saved === 'compact' ? 'compact' : 'comfortable';
    } catch {
      return 'comfortable';
    }
  });

  const rowMenuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  useSearchShortcut(searchInputRef);

  const toggleDensity = (next: TableDensity) => {
    setDensity(next);
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  };
  const cellPad = density === 'compact' ? 'px-4 py-2' : 'px-4 py-4';

  useEffect(() => {
    if (!openRowMenuId) return;
    const handleOutside = (e: MouseEvent) => {
      if (rowMenuRef.current && !rowMenuRef.current.contains(e.target as Node)) {
        setOpenRowMenuId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenRowMenuId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openRowMenuId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const locations = useMemo(() => getUniqueReportLocations(reports), [reports]);
  const categories = useMemo(() => getUniqueReportCategories(reports), [reports]);

  const filteredReports = useMemo(
    () =>
      filterAndSortAdminReports(reports, {
        search,
        status: statusFilter,
        priority: priorityFilter,
        location: locationFilter,
        category: categoryFilter,
        sort,
      }),
    [reports, search, statusFilter, priorityFilter, locationFilter, categoryFilter, sort]
  );

  const activeReport: AdminReport | null = useMemo(
    () => reports.find((r) => r.id === activeReportId) ?? null,
    [reports, activeReportId]
  );

  const activeFilterCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (priorityFilter !== 'All' ? 1 : 0) +
    (locationFilter !== 'All' ? 1 : 0) +
    (categoryFilter !== 'All' ? 1 : 0);

  const allSelected =
    filteredReports.length > 0 &&
    filteredReports.every((r) => selectedIds.includes(r.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReports.map((r) => r.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openReport = (id: string, mode: AdminDrawerMode = 'detail') => {
    setOpenRowMenuId(null);
    setActiveReportId(id);
    setDrawerMode(mode);
  };

  const clearFilters = () => {
    setStatusFilter('All');
    setPriorityFilter('All');
    setLocationFilter('All');
    setCategoryFilter('All');
    setSort('newest');
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleSortHeader = (target: AdminSortOption) => {
    if (target === 'newest' && sort === 'newest') {
      setSort('oldest');
    } else {
      setSort(target);
    }
  };

  const handleAssign = (reportId: string, staffId: string, note: string) => {
    const member = staff.find((s) => s.id === staffId);
    assignReport(reportId, staffId, note);
    setToast(member ? `Assigned to ${member.fullName}.` : 'Report assigned.');
  };

  const handleUpdateStatus = (
    reportId: string,
    status: ReportStatus,
    publicUpdate: string
  ) => {
    updateReportStatus(reportId, status, publicUpdate);
    setToast(`Status updated to ${status}.`);
  };

  const handleExportCsv = () => {
    const csv = exportAdminReportsCsv(filteredReports);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campusfix-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToast(`Exported ${filteredReports.length} reports to CSV.`);
  };

  const handleBulkAssign = () => {
    if (!bulkStaffId || selectedIds.length === 0) return;
    const member = staff.find((s) => s.id === bulkStaffId);
    bulkAssignReports(selectedIds, bulkStaffId);
    setToast(
      `Assigned ${selectedIds.length} ${selectedIds.length === 1 ? 'report' : 'reports'} to ${member?.fullName ?? 'staff'}.`
    );
    setSelectedIds([]);
    setBulkStaffId('');
  };

  const handleBulkStatus = () => {
    if (!bulkStatus || selectedIds.length === 0) return;
    bulkUpdateStatus(selectedIds, bulkStatus);
    setToast(
      `Updated ${selectedIds.length} ${selectedIds.length === 1 ? 'report' : 'reports'} to ${bulkStatus}.`
    );
    setSelectedIds([]);
    setBulkStatus('');
  };

  return (
    <AdminShell title="Reports">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8 print:max-w-none print:px-0 print:pt-0">
        {/* Print-only Queue Header */}
        <div className="mb-4 hidden border-b border-slate-300 pb-3 print:block">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            CampusFix · Maintenance Reports
          </p>
          <h1 className="text-[22px] font-bold text-slate-900">Report Queue Summary</h1>
          <p className="text-[12px] text-slate-600">
            {filteredReports.length} {filteredReports.length === 1 ? 'report' : 'reports'}
            {statusFilter !== 'All' ? ` · Status: ${statusFilter}` : ''}
            {priorityFilter !== 'All' ? ` · Priority: ${priorityFilter}` : ''}
            {categoryFilter !== 'All' ? ` · Category: ${categoryFilter}` : ''}
            {locationFilter !== 'All' ? ` · Location: ${locationFilter}` : ''}
          </p>
        </div>

        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between print:hidden">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900">Reports</h1>
            <p className="mt-1 text-[15px] text-slate-600">
              Review campus issues and assign maintenance work.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              disabled={filteredReports.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredReports.length === 0}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Inline confirmation banner */}
        <AnimatePresence>
          {toast && (
            <AnimatedInlineMessage
              role="status"
              className="mt-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] font-medium text-emerald-800 print:hidden"
            >
              <span>{toast}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="text-emerald-700 hover:text-emerald-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </AnimatedInlineMessage>
          )}
        </AnimatePresence>

        {/* Controls Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 md:flex-nowrap print:hidden">
          {/* Search */}
          <div className="relative min-w-[160px] flex-1 lg:max-w-[300px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports… (press /)"
              aria-label="Search reports"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Tablet & Desktop Status / Priority dropdowns */}
          <div className="relative hidden md:block">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'All')}
              className="h-10 appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-8 text-[14px] font-medium text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">Status</option>
              {CORE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </div>

          <div className="relative hidden md:block">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as WorkOrderPriority | 'All')
              }
              className="h-10 appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-8 text-[14px] font-medium text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">Priority</option>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </div>

          {/* Desktop Location dropdown */}
          <div className="relative hidden lg:block">
            <select
              aria-label="Filter by location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="h-10 appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-8 text-[14px] font-medium text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="All">Location</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </div>

          {/* Mobile & Tablet Filters Button */}
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-[14px] font-medium text-slate-800 hover:bg-slate-50 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#1d5cf6] px-1 text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Desktop Sort dropdown (right-aligned) */}
          <div className="relative ml-auto hidden lg:block">
            <select
              aria-label="Sort reports"
              value={sort}
              onChange={(e) => setSort(e.target.value as AdminSortOption)}
              className="h-10 appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-8 text-[14px] font-medium text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {(Object.keys(SORT_LABELS) as AdminSortOption[]).map((option) => (
                <option key={option} value={option}>
                  Sort: {SORT_LABELS[option]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
          </div>

          {/* Desktop Table Density Toggle */}
          <div
            role="group"
            aria-label="Table row density"
            className="hidden h-10 items-center rounded-lg border border-slate-300 bg-white p-0.5 lg:inline-flex"
          >
            <button
              type="button"
              onClick={() => toggleDensity('comfortable')}
              aria-pressed={density === 'comfortable'}
              className={`h-8 rounded-md px-2.5 text-[12px] font-medium transition-colors ${
                density === 'comfortable'
                  ? 'bg-[#eff6ff] text-[#1d4ed8]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Comfortable
            </button>
            <button
              type="button"
              onClick={() => toggleDensity('compact')}
              aria-pressed={density === 'compact'}
              className={`inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-[12px] font-medium transition-colors ${
                density === 'compact'
                  ? 'bg-[#eff6ff] text-[#1d4ed8]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compact</span>
            </button>
          </div>
        </div>

        {/* Bulk actions bar */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <AnimatedInlineMessage
              role="status"
              className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-[13px] print:hidden"
            >
              <span className="font-semibold text-[#1e3a8a]">
                {selectedIds.length} selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Bulk assign staff member"
                  value={bulkStaffId}
                  onChange={(e) => setBulkStaffId(e.target.value)}
                  className="h-8 rounded-lg border border-blue-200 bg-white px-2.5 text-[12px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none"
                >
                  <option value="">Assign to…</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.fullName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!bulkStaffId}
                  onClick={handleBulkAssign}
                  className="h-8 rounded-lg bg-[#1d5cf6] px-3 text-[12px] font-medium text-white hover:bg-[#1749cc] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  Apply assign
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Bulk update status"
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value as ReportStatus | '')}
                  className="h-8 rounded-lg border border-blue-200 bg-white px-2.5 text-[12px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none"
                >
                  <option value="">Set status…</option>
                  {CORE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!bulkStatus}
                  onClick={handleBulkStatus}
                  className="h-8 rounded-lg border border-[#1d5cf6] bg-white px-3 text-[12px] font-medium text-[#1d5cf6] hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  Apply status
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="ml-auto font-medium text-[#1e3a8a] hover:underline"
              >
                Clear selection
              </button>
            </AnimatedInlineMessage>
          )}
        </AnimatePresence>

        {/* Count & Active filter chips */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <p>
              {filteredReports.length} {filteredReports.length === 1 ? 'report' : 'reports'}
              {!isLiveBackend ? ' · Sample data' : ''}
            </p>
            {categoryFilter !== 'All' && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  const next = new URLSearchParams(searchParams);
                  next.delete('category');
                  setSearchParams(next, { replace: true });
                }}
                className="inline-flex items-center gap-1 rounded-md border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-[12px] font-medium text-[#1d4ed8] hover:bg-blue-100/70"
              >
                <span>Category: {categoryFilter}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {locationFilter !== 'All' && (
              <button
                type="button"
                onClick={() => {
                  setLocationFilter('All');
                  const next = new URLSearchParams(searchParams);
                  next.delete('location');
                  setSearchParams(next, { replace: true });
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-slate-700 hover:bg-slate-200"
              >
                <span>Location: {locationFilter}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {statusFilter !== 'All' && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All');
                  const next = new URLSearchParams(searchParams);
                  next.delete('status');
                  setSearchParams(next, { replace: true });
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-slate-700 hover:bg-slate-200"
              >
                <span>Status: {statusFilter}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-medium text-[#1d4ed8] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Empty State */}
        {filteredReports.length === 0 ? (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="text-[16px] font-semibold text-slate-900">No reports found</h2>
            <p className="mt-1 text-[14px] text-slate-600">
              Try changing your search or clearing the active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                clearFilters();
              }}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[14px] font-medium text-slate-800 hover:bg-slate-50"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Data Table (Page 2) */}
            <div className="mt-3 hidden overflow-visible rounded-xl border border-slate-200 bg-white lg:block print:block print:border-slate-300">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                    <th className="w-12 px-4 py-3 print:hidden">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        aria-label="Select all reports"
                        className="h-4 w-4 rounded border-slate-300 accent-[#1d5cf6]"
                      />
                    </th>
                    <th
                      className="px-4 py-3"
                      aria-sort={sort === 'report' ? 'ascending' : 'none'}
                    >
                      <button
                        type="button"
                        onClick={() => handleSortHeader('report')}
                        className="inline-flex items-center gap-1 uppercase hover:text-slate-800"
                      >
                        <span>Report</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th
                      className="px-4 py-3"
                      aria-sort={sort === 'status' ? 'ascending' : 'none'}
                    >
                      <button
                        type="button"
                        onClick={() => handleSortHeader('status')}
                        className="inline-flex items-center gap-1 uppercase hover:text-slate-800"
                      >
                        <span>Status</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th
                      className="px-4 py-3"
                      aria-sort={sort === 'priority' ? 'ascending' : 'none'}
                    >
                      <button
                        type="button"
                        onClick={() => handleSortHeader('priority')}
                        className="inline-flex items-center gap-1 uppercase hover:text-slate-800"
                      >
                        <span>Priority</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-4 py-3">Location</th>
                    <th
                      className="px-4 py-3"
                      aria-sort={
                        sort === 'newest'
                          ? 'descending'
                          : sort === 'oldest'
                            ? 'ascending'
                            : 'none'
                      }
                    >
                      <button
                        type="button"
                        onClick={() => handleSortHeader('newest')}
                        className="inline-flex items-center gap-1 uppercase hover:text-slate-800"
                      >
                        <span>Submitted</span>
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="w-12 px-4 py-3 print:hidden">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredReports.map((report) => {
                    const checked = selectedIds.includes(report.id);
                    const menuOpen = openRowMenuId === report.id;
                    return (
                      <tr
                        key={report.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className={`${cellPad} align-middle print:hidden`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOne(report.id)}
                            aria-label={`Select ${report.title}`}
                            className="h-4 w-4 rounded border-slate-300 accent-[#1d5cf6]"
                          />
                        </td>
                        <td className={`${cellPad} align-middle`}>
                          <button
                            type="button"
                            onClick={() => openReport(report.id, 'detail')}
                            className="text-left focus:outline-none focus-visible:underline"
                          >
                            <p className="text-[14px] font-semibold text-slate-900 hover:text-[#113569]">
                              {report.title}
                            </p>
                            <p className="mt-0.5 text-[13px] text-slate-500">
                              {report.category}
                            </p>
                          </button>
                        </td>
                        <td className={`${cellPad} align-middle`}>
                          <StatusBadge status={report.status} />
                        </td>
                        <td className={`${cellPad} align-middle`}>
                          <PriorityIndicator priority={report.priority} />
                        </td>
                        <td className={`${cellPad} align-middle text-[14px] text-slate-700`}>
                          {report.building} · {report.roomOrDetail}
                        </td>
                        <td className={`${cellPad} align-middle text-[14px] text-slate-600 whitespace-nowrap`}>
                          {report.submittedLabel}
                        </td>
                        <td className={`${cellPad} align-middle text-right print:hidden`}>
                          <div
                            ref={menuOpen ? rowMenuRef : null}
                            className="relative inline-block text-left"
                          >
                            <button
                              type="button"
                              aria-label={`Actions for ${report.title}`}
                              aria-haspopup="menu"
                              aria-expanded={menuOpen}
                              onClick={() =>
                                setOpenRowMenuId((prev) =>
                                  prev === report.id ? null : report.id
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            >
                              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <AnimatePresence>
                              {menuOpen && (
                                <motion.div
                                  {...DROPDOWN_MOTION}
                                  role="menu"
                                  className="absolute right-0 top-[calc(100%+4px)] z-30 w-44 origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 text-left shadow-lg"
                                >
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => openReport(report.id, 'detail')}
                                    className="block w-full px-3.5 py-2 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
                                  >
                                    View details
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => openReport(report.id, 'assign')}
                                    className="block w-full px-3.5 py-2 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
                                  >
                                    Assign
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => openReport(report.id, 'status')}
                                    className="block w-full px-3.5 py-2 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
                                  >
                                    Update status
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Tablet 2-col Card Grid (Page 10) & Mobile 1-col Card Stack (Page 18) */}
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden print:hidden">
              {filteredReports.map((report) => (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => openReport(report.id, 'detail')}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={report.status} />
                    <PriorityIndicator priority={report.priority} />
                  </div>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                    {report.category}
                  </p>
                  <h2 className="mt-1 text-[16px] font-semibold text-slate-900">
                    {report.title}
                  </h2>
                  <p className="mt-1 text-[14px] text-slate-600">
                    {report.building} · {report.roomOrDetail}
                  </p>
                  <p className="mt-auto pt-3 text-[13px] text-slate-500">
                    {report.reference} · {report.submittedLabel}
                  </p>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Mobile & Tablet Filters Drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <motion.div
            {...BACKDROP_MOTION}
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 md:items-center lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filters-drawer-title"
          >
            <div
              className="fixed inset-0"
              onClick={() => setFiltersOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              {...MODAL_MOTION}
              className="relative z-10 w-full rounded-t-2xl bg-white p-5 shadow-2xl md:max-w-[420px] md:rounded-2xl"
            >
            <div className="flex items-center justify-between">
              <h2 id="filters-drawer-title" className="text-[18px] font-bold text-slate-900">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="mobile-filter-status"
                  className="mb-1.5 block text-[13px] font-medium text-slate-700"
                >
                  Status
                </label>
                <div className="relative">
                  <select
                    id="mobile-filter-status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'All')}
                    className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 text-[14px]"
                  >
                    <option value="All">All statuses</option>
                    {CORE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mobile-filter-priority"
                  className="mb-1.5 block text-[13px] font-medium text-slate-700"
                >
                  Priority
                </label>
                <div className="relative">
                  <select
                    id="mobile-filter-priority"
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(e.target.value as WorkOrderPriority | 'All')
                    }
                    className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 text-[14px]"
                  >
                    <option value="All">All priorities</option>
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mobile-filter-location"
                  className="mb-1.5 block text-[13px] font-medium text-slate-700"
                >
                  Location
                </label>
                <div className="relative">
                  <select
                    id="mobile-filter-location"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 text-[14px]"
                  >
                    <option value="All">All locations</option>
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mobile-filter-category"
                  className="mb-1.5 block text-[13px] font-medium text-slate-700"
                >
                  Category
                </label>
                <div className="relative">
                  <select
                    id="mobile-filter-category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 text-[14px]"
                  >
                    <option value="All">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="mobile-filter-sort"
                  className="mb-1.5 block text-[13px] font-medium text-slate-700"
                >
                  Sort
                </label>
                <div className="relative">
                  <select
                    id="mobile-filter-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as AdminSortOption)}
                    className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 text-[14px]"
                  >
                    {(Object.keys(SORT_LABELS) as AdminSortOption[]).map((option) => (
                      <option key={option} value={option}>
                        {SORT_LABELS[option]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="flex h-11 flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white text-[14px] font-medium text-slate-800 hover:bg-slate-50"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#1d5cf6] text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Apply
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Detail / Assign / Update Status Drawer */}
      <AnimatePresence>
        {activeReport && (
          <AdminReportDrawer
            key={drawerMode === 'assign' ? 'admin-drawer-assign' : 'admin-drawer-panel'}
            report={activeReport}
            mode={drawerMode}
            staff={staff}
            onClose={() => setActiveReportId(null)}
            onChangeMode={setDrawerMode}
            onAssign={handleAssign}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </AnimatePresence>
    </AdminShell>
  );
}

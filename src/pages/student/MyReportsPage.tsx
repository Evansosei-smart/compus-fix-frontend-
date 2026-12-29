import { useMemo, useState } from 'react';
import { FileText, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../../components/layout/AppShell';
import { StaggerGroup, StaggerItem } from '../../components/motion/MotionPrimitives';
import { ReportCard } from '../../components/reports/ReportCard';
import { useReports } from '../../context/ReportsContext';
import { CORE_STATUSES, type ReportStatus } from '../../types/campusfix';

function ReportCardSkeleton() {
  return (
    <div
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <div className="h-6 w-24 rounded-full bg-slate-200" />
        <div className="h-4 w-20 rounded bg-slate-100" />
      </div>
      <div className="mt-4 h-3 w-20 rounded bg-slate-100" />
      <div className="mt-2 h-5 w-3/4 rounded bg-slate-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
      <div className="mt-5 flex items-center gap-2">
        <div className="h-5 w-5 rounded-full bg-slate-200" />
        <div className="h-0.5 flex-1 bg-slate-200" />
        <div className="h-5 w-5 rounded-full bg-slate-200" />
        <div className="h-0.5 flex-1 bg-slate-200" />
        <div className="h-5 w-5 rounded-full bg-slate-200" />
        <div className="h-0.5 flex-1 bg-slate-200" />
        <div className="h-5 w-5 rounded-full bg-slate-200" />
        <div className="h-0.5 flex-1 bg-slate-200" />
        <div className="h-5 w-5 rounded-full bg-slate-200" />
      </div>
      <div className="mt-3 flex justify-between">
        <div className="h-3.5 w-20 rounded bg-slate-200" />
        <div className="h-3.5 w-16 rounded bg-slate-100" />
      </div>
    </div>
  );
}

/**
 * My reports screen matching Figma B1 (Empty), E1 (Mobile), T2 (Tablet),
 * D2 (Desktop), and full-res Pages 5, 7, and 9.
 */
export function MyReportsPage() {
  const { myReports, loading, error, refreshReports } = useReports();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All');

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    return myReports.filter((report) => {
      if (statusFilter !== 'All' && report.status !== statusFilter) {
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
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [myReports, search, statusFilter]);

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 pt-7 sm:px-6 sm:pt-9 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[32px]">
              My reports
            </h1>
            {!loading && !error && myReports.length > 0 && (
              <p className="mt-1 text-[14px] text-slate-600">
                Showing {filteredReports.length} of {myReports.length}{' '}
                {myReports.length === 1 ? 'report' : 'reports'}
              </p>
            )}
          </div>

          {!loading && !error && myReports.length > 0 && (
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reference, issue, building"
                  aria-label="Search my reports"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20 sm:w-64"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'All')}
                aria-label="Filter reports by status"
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
              >
                <option value="All">All statuses</option>
                {CORE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {loading && (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading reports">
            <ReportCardSkeleton />
            <ReportCardSkeleton />
            <ReportCardSkeleton />
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="text-[15px] font-medium text-red-900">Could not load your reports</p>
            <p className="mt-1 text-[14px] text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void refreshReports()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-red-300 bg-white px-4 text-[14px] font-medium text-red-800 hover:bg-red-50"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        )}

        {!loading && !error && myReports.length === 0 && (
          <div className="mx-auto mt-14 flex max-w-[380px] flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eff6ff] text-[#1d4ed8]">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-[18px] font-semibold text-slate-900">No reports yet</h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
              When you submit a report, you can follow its progress here.
            </p>
            <Link
              to="/report"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc]"
            >
              Submit a report
            </Link>
          </div>
        )}

        {!loading && !error && myReports.length > 0 && filteredReports.length === 0 && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-[15px] font-semibold text-slate-900">
              No reports match your filters
            </p>
            <p className="mt-1 text-[14px] text-slate-600">
              Try a different keyword or clear your filters to see all submitted reports.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                }}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredReports.length > 0 && (
          <StaggerGroup
            stagger={0.045}
            delayChildren={0.02}
            className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredReports.map((report) => (
              <StaggerItem key={report.id}>
                <ReportCard
                  report={report}
                  to={`/reports/${encodeURIComponent(report.id)}`}
                />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </AppShell>
  );
}

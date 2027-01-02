import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, Clock, Download, History, Printer, Wrench } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import {
  AnimatedBar,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../../components/motion/MotionPrimitives';
import { useAdmin } from '../../context/AdminContext';
import type { ReportStatus } from '../../types/campusfix';
import { buildAdminOverviewMetrics, exportAdminReportsCsv } from '../../utils/admin';

const STATUS_BAR_COLOR: Record<ReportStatus, string> = {
  Submitted: 'bg-blue-600',
  'Under review': 'bg-blue-500',
  Assigned: 'bg-blue-700',
  'In progress': 'bg-violet-700',
  Resolved: 'bg-emerald-700',
  Rejected: 'bg-red-700',
};

export function AdminOverviewPage() {
  const { reports, auditLog, staff, categories, departments } = useAdmin();

  const metrics = useMemo(() => buildAdminOverviewMetrics(reports), [reports]);
  const recentAudit = auditLog.slice(0, 8);

  const handleExportCsv = () => {
    const csv = exportAdminReportsCsv(reports);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campusfix-overview-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const todayLabel = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <AdminShell title="Overview">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8 print:max-w-none print:px-0 print:pt-0">
        {/* Print-only Executive Header */}
        <div className="mb-4 hidden border-b border-slate-300 pb-3 print:block">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            CampusFix · Maintenance Overview
          </p>
          <h1 className="text-[22px] font-bold text-slate-900">Campus Maintenance Summary</h1>
          <p className="text-[12px] text-slate-600">
            Generated {todayLabel} · {reports.length} total reports · {metrics.resolutionRate}% resolved
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between print:hidden">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900">Overview</h1>
            <p className="mt-1 text-[15px] text-slate-600">
              Live snapshot of campus maintenance reports, buildings, and team activity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={reports.length === 0}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Print summary</span>
            </button>
            <Link
              to="/admin/reports"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white hover:bg-[#1749cc]"
            >
              <span>Manage reports</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <StaggerGroup
          aria-label="Key metrics"
          stagger={0.045}
          delayChildren={0.04}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_8px_20px_-14px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[12px] font-semibold uppercase tracking-wide">Total</span>
              <ClipboardList className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-[28px] font-bold text-slate-900">{metrics.total}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">All tracked reports</p>
          </StaggerItem>

          <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_8px_20px_-14px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[12px] font-semibold uppercase tracking-wide">Open</span>
              <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
            </div>
            <p className="mt-2 text-[28px] font-bold text-slate-900">{metrics.open}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">Awaiting completion</p>
          </StaggerItem>

          <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_8px_20px_-14px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[12px] font-semibold uppercase tracking-wide">In progress</span>
              <Wrench className="h-4 w-4 text-sky-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-[28px] font-bold text-slate-900">{metrics.inProgress}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">Active work orders</p>
          </StaggerItem>

          <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_8px_20px_-14px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[12px] font-semibold uppercase tracking-wide">Resolved</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-[28px] font-bold text-slate-900">{metrics.resolved}</p>
            <p className="mt-0.5 text-[12px] text-slate-500">Closed reports</p>
          </StaggerItem>

          <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_8px_20px_-14px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[12px] font-semibold uppercase tracking-wide">Rate</span>
              <span className="text-[12px] font-semibold text-emerald-700">Resolved</span>
            </div>
            <p className="mt-2 text-[28px] font-bold text-slate-900">{metrics.resolutionRate}%</p>
            <p className="mt-0.5 text-[12px] text-slate-500">
              {staff.length} staff · {departments.length} depts
            </p>
          </StaggerItem>
        </StaggerGroup>

        {/* Breakdown Charts Row */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Reveal immediate delay={0.12} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
            <h2 className="text-[16px] font-bold text-slate-900">Reports by status</h2>
            <p className="mt-0.5 text-[13px] text-slate-500">
              Select a status to view matching reports.
            </p>
            <div className="mt-5 space-y-2.5">
              {metrics.statusBreakdown.map((item, idx) => (
                <Link
                  key={item.status}
                  to={`/admin/reports?status=${encodeURIComponent(item.status)}`}
                  className="group block rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
                >
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-slate-800 group-hover:text-[#1d4ed8]">
                      {item.status}
                    </span>
                    <span className="font-semibold text-slate-600">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <AnimatedBar
                      percent={item.percent}
                      delay={0.1 + idx * 0.05}
                      className={STATUS_BAR_COLOR[item.status]}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal immediate delay={0.16} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
            <h2 className="text-[16px] font-bold text-slate-900">Reports by category</h2>
            <p className="mt-0.5 text-[13px] text-slate-500">
              Select a category to filter the queue.
            </p>
            <div className="mt-5 space-y-2.5">
              {metrics.categoryBreakdown.length === 0 ? (
                <p className="text-[14px] text-slate-500">No reports recorded yet.</p>
              ) : (
                metrics.categoryBreakdown.map((item, idx) => (
                  <Link
                    key={item.category}
                    to={`/admin/reports?category=${encodeURIComponent(item.category)}`}
                    className="group block rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[13px]">
                      <span className="truncate pr-2 font-medium text-slate-800 group-hover:text-[#1d4ed8]">
                        {item.category}
                      </span>
                      <span className="shrink-0 font-semibold text-slate-600">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <AnimatedBar
                        percent={item.percent}
                        delay={0.13 + idx * 0.05}
                        className="bg-[#1d5cf6]"
                      />
                    </div>
                  </Link>
                ))
              )}
            </div>
            <div className="mt-5 border-t border-slate-100 pt-3.5 text-[13px] text-slate-600">
              {categories.filter((c) => c.active).length} active categories.{' '}
              <Link to="/admin/categories" className="font-medium text-[#1d4ed8] hover:underline">
                Manage
              </Link>
            </div>
          </Reveal>

          <Reveal immediate delay={0.2} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:col-span-4">
            <h2 className="text-[16px] font-bold text-slate-900">Top affected buildings</h2>
            <p className="mt-0.5 text-[13px] text-slate-500">
              Select a location to inspect its reports.
            </p>
            <div className="mt-5 space-y-2.5">
              {metrics.topBuildings.length === 0 ? (
                <p className="text-[14px] text-slate-500">No reports recorded yet.</p>
              ) : (
                metrics.topBuildings.map((item, idx) => (
                  <Link
                    key={item.building}
                    to={`/admin/reports?location=${encodeURIComponent(item.building)}`}
                    className="group block rounded-lg px-2 py-1.5 -mx-2 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[13px]">
                      <span className="truncate pr-2 font-medium text-slate-800 group-hover:text-[#1d4ed8]">
                        {item.building}
                      </span>
                      <span className="shrink-0 font-semibold text-slate-600">
                        {item.count} {item.count === 1 ? 'report' : 'reports'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <AnimatedBar
                        percent={item.percent}
                        delay={0.16 + idx * 0.05}
                        className="bg-[#0f356a]"
                      />
                    </div>
                  </Link>
                ))
              )}
            </div>
            <div className="mt-5 border-t border-slate-100 pt-3.5 text-[13px] text-slate-600">
              {departments.length} departments · {staff.length} staff members.
            </div>
          </Reveal>
        </div>

        {/* Recent Audit Activity */}
        <Reveal delay={0.08} className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
              <h2 className="text-[16px] font-bold text-slate-900">Recent audit activity</h2>
            </div>
            <span className="text-[12px] text-slate-500">
              Showing {recentAudit.length} of {auditLog.length} entries
            </span>
          </div>

          {recentAudit.length === 0 ? (
            <p className="mt-4 text-[14px] text-slate-500">No activity recorded yet.</p>
          ) : (
            <StaggerGroup inView stagger={0.03} delayChildren={0.04} className="mt-4 divide-y divide-slate-100">
              {recentAudit.map((entry) => (
                <StaggerItem
                  key={entry.id}
                  distance={8}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] text-slate-900">
                      <span className="font-semibold">{entry.actorName}</span>{' '}
                      <span className="text-slate-600">{entry.action.toLowerCase()}</span>{' '}
                      <span className="font-semibold text-[#113569]">{entry.target}</span>
                    </p>
                    <p className="mt-0.5 text-[13px] text-slate-600">{entry.details}</p>
                  </div>
                  <span className="shrink-0 text-[12px] text-slate-500">{entry.timestamp}</span>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </Reveal>
      </div>
    </AdminShell>
  );
}

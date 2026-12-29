import { Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { VerticalTimeline } from '../../components/common/ProgressStepper';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AppShell } from '../../components/layout/AppShell';
import { useReports } from '../../context/ReportsContext';
import { buildInitialTimeline, formatLocationLine } from '../../utils/campusfix';

/**
 * Confirmation screen matching Figma D1 (Mobile), T4 (Tablet), and D5 (Desktop).
 */
export function ReportSubmittedPage() {
  const { id } = useParams<{ id: string }>();
  const { getReportById, loading } = useReports();
  const report = id ? getReportById(id) : undefined;

  if (!loading && !report) {
    return (
      <AppShell hideBottomTabs>
        <div className="mx-auto max-w-[560px] px-4 pt-12 text-center sm:px-6">
          <h1 className="text-[22px] font-bold text-slate-900">Report not found</h1>
          <p className="mt-2 text-[14px] text-slate-600">
            We could not find this submitted report in your account.
          </p>
          <Link
            to="/reports"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white hover:bg-[#1749cc]"
          >
            Back to My reports
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell hideBottomTabs>
      <div className="mx-auto max-w-[560px] px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ecfdf5] text-[#047857]">
            <Check className="h-7 w-7 stroke-[2.5]" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-[26px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[28px]">
            Report submitted
          </h1>
          <p className="mt-1.5 text-[14px] text-slate-600 sm:text-[15px]">
            We have received your report. You can follow its progress at any time.
          </p>
        </div>

        {/* Reference card */}
        <div className="mt-7 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-slate-500">Reference</p>
              <p className="mt-0.5 text-[18px] font-bold text-slate-900">
                {report?.reference ?? 'CF-1042'}
              </p>
            </div>
            <StatusBadge status="Submitted" />
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="text-[15px] font-semibold text-slate-900">
              {report?.title ?? 'Maintenance report'}
            </p>
            <p className="mt-0.5 text-[13px] text-slate-500">
              {report
                ? `${report.category} · ${formatLocationLine(report.building, report.roomOrDetail)}`
                : 'Building · Area'}
            </p>
          </div>
        </div>

        {/* What happens next vertical timeline */}
        <section
          aria-labelledby="what-next-heading"
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
        >
          <h2 id="what-next-heading" className="text-[16px] font-semibold text-slate-900">
            What happens next
          </h2>
          <div className="mt-4">
            <VerticalTimeline
              currentStatus="Submitted"
              timeline={report?.timeline ?? buildInitialTimeline('Current · Date and time')}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={report ? `/reports/${encodeURIComponent(report.id)}` : '/reports'}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] sm:h-11 sm:w-auto"
          >
            View my report
          </Link>
          <Link
            to="/reports"
            className="flex h-12 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-50 sm:h-11 sm:w-auto"
          >
            Back to my reports
          </Link>
          <Link
            to="/report"
            className="flex h-11 w-full items-center justify-center rounded-lg px-4 text-[14px] font-medium text-[#1d4ed8] hover:underline sm:w-auto"
          >
            Report another problem
          </Link>
        </div>
      </div>
    </AppShell>
  );
}

import { Link } from 'react-router-dom';
import type { MaintenanceReport } from '../../types/campusfix';
import { formatLocationLine } from '../../utils/campusfix';
import { ProgressStepper } from '../common/ProgressStepper';
import { StatusBadge } from '../common/StatusBadge';

interface ReportCardProps {
  report: MaintenanceReport;
  to?: string;
}

/**
 * Exact report card layout from Figma Pages 5 (Desktop), 7 (Tablet), and 9 (Mobile).
 */
export function ReportCard({ report, to }: ReportCardProps) {
  const cardContent = (
    <>
      <div className="flex items-center justify-between gap-3">
        <StatusBadge status={report.status} />
        <span className="text-[13px] text-slate-500 whitespace-nowrap">
          {report.relativeLabel}
        </span>
      </div>

      <p className="mt-4 text-[12px] font-medium uppercase tracking-wide text-slate-600">
        {report.category}
      </p>

      <h3 className="mt-1 text-[18px] font-semibold leading-snug text-slate-900">
        {report.title}
      </h3>

      <p className="mt-1 text-[14px] text-slate-500">
        {formatLocationLine(report.building, report.roomOrDetail)}
      </p>

      <div className="mt-5">
        <ProgressStepper status={report.status} />
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="block rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_-14px_rgba(15,23,42,0.16)] active:translate-y-0 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      {cardContent}
    </div>
  );
}

import { Check, MapPin, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import type { PublicReportSummary } from '../../types/campusfix';
import { formatLocationLine } from '../../utils/campusfix';
import { StatusBadge } from '../common/StatusBadge';
import { SPRING_SNAPPY } from '../motion/MotionPrimitives';

interface NearbyReportCardProps {
  report: PublicReportSummary;
  onToggleMeToo: (reportId: string) => void;
  showDetailLink?: boolean;
  compact?: boolean;
}

/**
 * Privacy-safe public Nearby report card (F1, T6, D7, and C3 similar matches).
 * Never displays reporter name, email, or internal priority fields.
 */
export function NearbyReportCard({
  report,
  onToggleMeToo,
  showDetailLink = true,
  compact = false,
}: NearbyReportCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_-14px_rgba(15,23,42,0.14)] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={report.status} />
        <span className="text-[12px] text-slate-500 whitespace-nowrap sm:text-[13px]">
          {report.relativeLabel}
        </span>
      </div>

      <p className="mt-3 text-[11px] font-medium uppercase tracking-wide text-slate-500 sm:text-[12px]">
        {report.category}
      </p>

      {showDetailLink ? (
        <Link
          to={`/nearby/${encodeURIComponent(report.id)}`}
          className="mt-1 block text-[16px] font-semibold leading-snug text-slate-900 hover:text-[#1d4ed8] sm:text-[17px]"
        >
          {report.title}
        </Link>
      ) : (
        <h3 className="mt-1 text-[16px] font-semibold leading-snug text-slate-900 sm:text-[17px]">
          {report.title}
        </h3>
      )}

      <p className="mt-1 flex items-center gap-1.5 text-[13px] text-slate-500 sm:text-[14px]">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <span>{formatLocationLine(report.building, report.roomOrDetail)}</span>
      </p>

      <div className={compact ? 'mt-3' : 'mt-4'}>
        {report.isOwnReport ? (
          <span className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-[13px] font-medium text-slate-500">
            You reported this
          </span>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={() => onToggleMeToo(report.id)}
            aria-pressed={report.hasSupported}
            aria-label={`${report.hasSupported ? 'Remove Me too vote from' : 'Say Me too for'} ${report.title}`}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6] ${
              report.hasSupported
                ? 'border-[#1d5cf6] bg-[#1d5cf6] text-white hover:bg-[#1749cc]'
                : 'border-slate-300 bg-white text-slate-800 hover:border-[#bfdbfe] hover:bg-[#eff6ff] hover:text-[#1d4ed8]'
            }`}
          >
            {report.hasSupported ? (
              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            ) : (
              <Plus className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
            )}
            <span>Me too</span>
            <motion.span
              key={report.meTooCount}
              initial={{ opacity: 0.4, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING_SNAPPY}
              className={`ml-0.5 tabular-nums ${
                report.hasSupported ? 'text-blue-100' : 'text-slate-500'
              }`}
            >
              {report.meTooCount}
            </motion.span>
          </motion.button>
        )}
      </div>
    </article>
  );
}

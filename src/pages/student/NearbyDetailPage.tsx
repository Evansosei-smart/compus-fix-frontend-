import { ArrowLeft, Check, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ProgressStepper } from '../../components/common/ProgressStepper';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AppShell } from '../../components/layout/AppShell';
import { useReports } from '../../context/ReportsContext';
import { formatLocationLine } from '../../utils/campusfix';

/**
 * Public report detail screen with Me too voting matching Figma F2a (available),
 * F2b (voted), F2c (own report), and F3 (signed-out prompt).
 */
export function NearbyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { getNearbyById, toggleMeToo, openSignInPrompt } = useReports();
  const report = id ? getNearbyById(id) : undefined;

  if (!report) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[560px] px-4 pt-12 text-center sm:px-6">
          <h1 className="text-[22px] font-bold text-slate-900">Report not found</h1>
          <p className="mt-2 text-[14px] text-slate-600">
            This public report could not be found.
          </p>
          <Link
            to="/nearby"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white hover:bg-[#1749cc]"
          >
            Back to Nearby
          </Link>
        </div>
      </AppShell>
    );
  }

  const handleToggle = async () => {
    const res = await toggleMeToo(report.id);
    if (!res.ok && res.reason === 'auth_required') {
      openSignInPrompt(`/nearby/${encodeURIComponent(report.id)}`);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[680px] px-4 pt-6 sm:px-6 sm:pt-8">
        <Link
          to="/nearby"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1b3a6b] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Nearby</span>
        </Link>

        <div className="mt-5">
          <StatusBadge status={report.status} />
          <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-[-0.02em] text-slate-900 sm:text-[28px]">
            {report.title}
          </h1>
          <p className="mt-1 text-[14px] text-slate-600">
            {formatLocationLine(report.building, report.roomOrDetail)}
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
            Progress
          </p>
          <ProgressStepper status={report.status} />
        </div>

        {/* Privacy-safe details: Category, Location, Status ONLY (no reporter names/emails) */}
        <section
          aria-labelledby="public-details-heading"
          className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <h2
            id="public-details-heading"
            className="text-[12px] font-semibold uppercase tracking-wider text-slate-500"
          >
            Details
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[12px] font-medium text-slate-500">Category</dt>
              <dd className="mt-0.5 text-[14px] font-medium text-slate-900">{report.category}</dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-slate-500">Location</dt>
              <dd className="mt-0.5 text-[14px] font-medium text-slate-900">
                {formatLocationLine(report.building, report.roomOrDetail)}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium text-slate-500">Status</dt>
              <dd className="mt-0.5 text-[14px] font-medium text-slate-900">{report.status}</dd>
            </div>
          </dl>
        </section>

        {/* Is this your problem too? (F2a / F2b / F2c) */}
        <section
          aria-labelledby="me-too-heading"
          className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <h2 id="me-too-heading" className="text-[16px] font-semibold text-slate-900">
            Is this your problem too?
          </h2>

          <div className="mt-3">
            {report.isOwnReport ? (
              <button
                type="button"
                disabled
                className="inline-flex h-11 items-center rounded-lg border border-slate-200 bg-slate-100 px-5 text-[14px] font-medium text-slate-500"
              >
                You reported this
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleToggle()}
                aria-pressed={report.hasSupported}
                className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[14px] font-medium transition-colors ${
                  report.hasSupported
                    ? 'border-[#1d5cf6] bg-[#1d5cf6] text-white hover:bg-[#1749cc]'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-[#bfdbfe] hover:bg-[#eff6ff] hover:text-[#1d4ed8]'
                }`}
              >
                {report.hasSupported ? (
                  <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                )}
                <span>Me too</span>
                <span
                  className={`tabular-nums ${
                    report.hasSupported ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {report.meTooCount}
                </span>
              </button>
            )}
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
            {report.isOwnReport
              ? 'You reported this problem, so Me too is not available. You can follow it in My reports.'
              : report.hasSupported
                ? 'You supported this report. Tap again to take your vote back. One vote per signed-in person; it does not verify the report.'
                : 'If you have the same problem, add your voice instead of making a new report. One vote per signed-in person; it does not verify the report.'}
          </p>
        </section>
      </div>
    </AppShell>
  );
}

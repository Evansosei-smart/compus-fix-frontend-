import { useState } from 'react';
import { Check, Image as ImageIcon } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BeforeAfterComparison,
  PhotoLightbox,
  type LightboxState,
} from '../../components/common/PhotoLightbox';
import { PriorityIndicator } from '../../components/common/PriorityIndicator';
import { StatusBadge } from '../../components/common/StatusBadge';
import { StaffShell } from '../../components/layout/StaffShell';
import {
  DeclineAssignmentModal,
  MarkResolvedModal,
} from '../../components/staff/StaffModals';
import { useStaff } from '../../context/StaffContext';
import { CORE_STATUSES, type ReportPhoto } from '../../types/campusfix';
import { formatLocationLine, getStatusStepIndex } from '../../utils/campusfix';

/**
 * Staff Job Detail & History Job Detail matching Figma PDF:
 * Assigned job: Pages 5 (Desktop), 12 (Tablet), 17 (Mobile)
 * History resolved job: Pages 9 (Desktop), 16 (Tablet), 21 (Mobile)
 */
export function StaffJobDetailPage({ mode }: { mode: 'assigned' | 'history' }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getOrderById, acceptJob, declineJob, startJob, resolveJob } = useStaff();

  const [declineOpen, setDeclineOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const order = id ? getOrderById(id) : undefined;
  const backTo = mode === 'history' ? '/staff/history' : '/staff/assigned';
  const backLabel = mode === 'history' ? 'Back to history' : 'Back to assigned';

  if (!order) {
    return (
      <StaffShell title={mode === 'history' ? 'History' : 'Assigned'}>
        <div className="mx-auto max-w-[560px] px-4 pt-12 text-center">
          <h1 className="text-[22px] font-bold text-slate-900">Work order not found</h1>
          <p className="mt-2 text-[14px] text-slate-600">
            This work order may have been reassigned or removed.
          </p>
          <Link
            to={backTo}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white hover:bg-[#1749cc]"
          >
            {backLabel}
          </Link>
        </div>
      </StaffShell>
    );
  }

  const currentIdx = getStatusStepIndex(order.status);
  const isResolved = order.status === 'Resolved';

  const handleConfirmDecline = () => {
    declineJob(order.id);
    setDeclineOpen(false);
    navigate('/staff/assigned');
  };

  const handleConfirmResolve = (note: string, photos: ReportPhoto[]) => {
    resolveJob(order.id, note, photos);
    setResolveOpen(false);
    navigate(`/staff/history/${encodeURIComponent(order.id)}`);
  };

  return (
    <StaffShell title={mode === 'history' || isResolved ? 'History' : 'Assigned'}>
      <div className="mx-auto max-w-[1160px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <Link
          to={backTo}
          className="inline-block text-[14px] font-medium text-[#113569] hover:underline"
        >
          {backLabel}
        </Link>

        <h1 className="mt-6 text-[26px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[28px]">
          {order.title}
        </h1>
        <p className="mt-1 text-[14px] text-slate-600">
          {order.reference} · {formatLocationLine(order.building, order.roomOrDetail)}
        </p>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Job details card */}
          <section
            aria-labelledby="job-details-heading"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 lg:col-span-8"
          >
            <div className="flex items-center gap-3">
              <StatusBadge status={order.status} />
              <PriorityIndicator priority={order.priority} />
            </div>

            <h2
              id="job-details-heading"
              className="mt-5 text-[18px] font-bold text-slate-900"
            >
              Job details
            </h2>

            <p className="mt-2.5 text-[14px] text-slate-600">
              {order.category} · {formatLocationLine(order.building, order.roomOrDetail)}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-800">
              {order.description}
            </p>

            {order.internalNote && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-700">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Internal note (staff only)
                </p>
                <p className="mt-1">{order.internalNote}</p>
              </div>
            )}

            {order.photos.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2.5 text-[15px] font-bold text-slate-900">
                  Reported issue photos
                </h3>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {order.photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() =>
                        setLightbox({ photos: order.photos, index, label: 'Before · Reported' })
                      }
                      aria-label={`View reported photo ${photo.name}`}
                      className="group aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition-colors hover:border-[#bfdbfe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
                    >
                      {photo.dataUrl ? (
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-1.5 text-slate-400">
                          <ImageIcon className="h-5 w-5" aria-hidden="true" />
                          <span className="max-w-full truncate text-[10px] text-slate-500">
                            {photo.name}
                          </span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {order.status === 'Assigned' && order.assignmentState === 'awaiting_response' && (
              <>
                <p className="mt-4 text-[14px] text-slate-600">
                  Assignment: awaiting your response
                </p>
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => acceptJob(order.id)}
                    className="h-11 rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc]"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeclineOpen(true)}
                    className="h-11 rounded-lg border border-slate-400 bg-white px-6 text-[14px] font-medium text-[#113569] hover:bg-slate-50"
                  >
                    Decline
                  </button>
                </div>
              </>
            )}

            {order.status === 'Assigned' && order.assignmentState === 'accepted' && (
              <>
                <p className="mt-4 text-[14px] text-slate-600">
                  Assignment: you accepted this job
                </p>
                <button
                  type="button"
                  onClick={() => startJob(order.id)}
                  className="mt-5 h-11 w-full rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc] sm:w-auto"
                >
                  Start work
                </button>
              </>
            )}

            {order.status === 'In progress' && (
              <>
                <p className="mt-4 text-[14px] text-slate-600">Work is in progress.</p>
                <button
                  type="button"
                  onClick={() => setResolveOpen(true)}
                  className="mt-5 h-11 w-full rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc] sm:w-auto"
                >
                  Mark resolved
                </button>
              </>
            )}

            {isResolved && (
              <div className="mt-4 space-y-4">
                <p className="text-[14px] text-slate-600">
                  {order.resolvedLabel ?? 'Resolved today'}
                </p>

                {order.resolutionNote && (
                  <div className="pt-2">
                    <h3 className="text-[15px] font-bold text-slate-900">Resolution note</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-slate-700">
                      {order.resolutionNote}
                    </p>
                  </div>
                )}

                {order.photos.length > 0 && order.resolutionPhotos.length > 0 && (
                  <div className="pt-2">
                    <h3 className="mb-2.5 text-[15px] font-bold text-slate-900">
                      Before &amp; after comparison
                    </h3>
                    <BeforeAfterComparison
                      beforePhotos={order.photos}
                      afterPhotos={order.resolutionPhotos}
                      onOpenBefore={(index) =>
                        setLightbox({ photos: order.photos, index, label: 'Before · Reported' })
                      }
                      onOpenAfter={(index) =>
                        setLightbox({
                          photos: order.resolutionPhotos,
                          index,
                          label: 'After · Resolved',
                        })
                      }
                    />
                  </div>
                )}

                {order.resolutionPhotos.length > 0 && (
                  <div className="pt-2">
                    <h3 className="mb-2.5 text-[15px] font-bold text-slate-900">
                      Resolution photos
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {order.resolutionPhotos.map((photo, index) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() =>
                            setLightbox({
                              photos: order.resolutionPhotos,
                              index,
                              label: 'After · Resolved',
                            })
                          }
                          aria-label={`View resolution photo ${photo.name}`}
                          className="group aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition-colors hover:border-[#bfdbfe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
                        >
                          {photo.dataUrl ? (
                            <img
                              src={photo.dataUrl}
                              alt={photo.name}
                              className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-1.5 text-slate-400">
                              <ImageIcon className="h-5 w-5" aria-hidden="true" />
                              <span className="max-w-full truncate text-[10px] text-slate-500">
                                {photo.name}
                              </span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Status history card */}
          <section
            aria-labelledby="status-history-heading"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 lg:col-span-4"
          >
            <h2
              id="status-history-heading"
              className="text-[18px] font-bold text-slate-900"
            >
              Status history
            </h2>

            <ol className="mt-5 space-y-0">
              {CORE_STATUSES.map((step, index) => {
                const entry = order.timeline.find((t) => t.status === step);
                const isCompleted = isResolved ? true : index < currentIdx;
                const isCurrent = !isResolved && index === currentIdx;
                const isLast = index === CORE_STATUSES.length - 1;
                const lineDone = isResolved ? index < currentIdx : index < currentIdx;

                return (
                  <li key={step} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {!isLast && (
                      <span
                        className={`absolute left-[10px] top-5 bottom-0 w-[2px] ${
                          lineDone ? 'bg-[#1d5cf6]' : 'bg-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full ${
                        isCompleted
                          ? 'bg-[#1d5cf6] text-white'
                          : isCurrent
                            ? 'border-2 border-[#1d5cf6] bg-white'
                            : 'border-[1.75px] border-slate-400 bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {isCompleted && <Check className="h-3 w-3 stroke-[2.75]" />}
                      {isCurrent && <span className="h-2 w-2 rounded-full bg-[#1d5cf6]" />}
                    </span>
                    <div>
                      <p
                        className={`text-[14px] leading-snug ${
                          isCompleted || isCurrent
                            ? 'font-semibold text-slate-900'
                            : 'font-medium text-slate-500'
                        }`}
                      >
                        {step}
                      </p>
                      <p className="mt-0.5 text-[12px] text-slate-500">
                        {entry?.timestamp ?? '—'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>

      <DeclineAssignmentModal
        open={declineOpen}
        onCancel={() => setDeclineOpen(false)}
        onConfirm={handleConfirmDecline}
      />

      <MarkResolvedModal
        open={resolveOpen}
        onCancel={() => setResolveOpen(false)}
        onConfirm={handleConfirmResolve}
      />

      <PhotoLightbox
        state={lightbox}
        onChangeIndex={(nextIndex) =>
          setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))
        }
        onClose={() => setLightbox(null)}
      />
    </StaffShell>
  );
}

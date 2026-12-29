import {
  ArrowLeft,
  Image as ImageIcon,
  Pencil,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BeforeAfterComparison,
  PhotoLightbox,
  type LightboxState,
} from '../../components/common/PhotoLightbox';
import { VerticalTimeline } from '../../components/common/ProgressStepper';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AppShell } from '../../components/layout/AppShell';
import { useAdmin } from '../../context/AdminContext';
import { useReports } from '../../context/ReportsContext';
import { useToast } from '../../context/ToastContext';
import { CAMPUS_BUILDINGS, type ReportPhoto } from '../../types/campusfix';
import { formatLocationLine } from '../../utils/campusfix';

function PhotoGalleryGrid({
  photos,
  emptyLabel,
  onSelectIndex,
}: {
  photos: ReportPhoto[];
  emptyLabel: string;
  onSelectIndex: (index: number) => void;
}) {
  if (photos.length === 0) {
    return <p className="text-[14px] text-slate-500">{emptyLabel}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {photos.map((photo, index) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onSelectIndex(index)}
          aria-label={`View photo ${photo.name}`}
          className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition-colors hover:border-[#bfdbfe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
        >
          {photo.dataUrl ? (
            <img
              src={photo.dataUrl}
              alt={photo.name}
              className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-2 text-slate-400">
              <ImageIcon className="h-6 w-6" aria-hidden="true" />
              <span className="max-w-full truncate text-[11px] font-medium text-slate-500">
                {photo.name}
              </span>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

/**
 * Report details screen matching Figma E2 (in progress), E3 (resolved),
 * T5 (Tablet 2-column), and D6 (Desktop 2-column).
 */
export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getReportById, updateReport, withdrawReport, loading } = useReports();
  const { buildings } = useAdmin();
  const { showToast } = useToast();
  const availableBuildings = buildings.length > 0 ? buildings : CAMPUS_BUILDINGS;
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [editDescription, setEditDescription] = useState('');
  const [editBuilding, setEditBuilding] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const report = id ? getReportById(id) : undefined;
  const canModify = report?.status === 'Submitted';

  useEffect(() => {
    if (!editOpen && !withdrawOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !lightbox) {
        setEditOpen(false);
        setWithdrawOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightbox, editOpen, withdrawOpen]);

  const openEditModal = () => {
    if (!report) return;
    setEditDescription(report.description);
    setEditBuilding(report.building);
    setEditRoom(report.roomOrDetail);
    setActionError(null);
    setEditOpen(true);
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!report) return;
    setActionError(null);
    setActionBusy(true);
    try {
      await updateReport(report.id, {
        description: editDescription,
        building: editBuilding,
        roomOrDetail: editRoom,
      });
      setEditOpen(false);
      setSavedBanner(true);
      showToast('Report details updated.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save report changes.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleWithdraw = async () => {
    if (!report) return;
    setActionError(null);
    setActionBusy(true);
    try {
      await withdrawReport(report.id);
      showToast(`Withdrew report ${report.reference}.`, 'info');
      navigate('/reports', { replace: true });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to withdraw report.');
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[1040px] px-4 pt-8 sm:px-6 lg:px-8">
          <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="h-64 animate-pulse rounded-xl bg-slate-100 md:col-span-7" />
            <div className="h-64 animate-pulse rounded-xl bg-slate-100 md:col-span-5" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (!report) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[600px] px-4 pt-12 text-center sm:px-6">
          <h1 className="text-[22px] font-bold text-slate-900">Report not found</h1>
          <p className="mt-2 text-[14px] text-slate-600">
            We could not find this report. It may have been removed or you may not have access.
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
    <AppShell>
      <div className="mx-auto max-w-[1080px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1b3a6b] hover:underline print:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My reports</span>
        </Link>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={report.status} />
            <span className="text-[13px] font-medium text-slate-500">
              Reference {report.reference}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print summary</span>
            </button>
            {canModify && (
              <>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit details</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActionError(null);
                    setWithdrawOpen(true);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-[13px] font-medium text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Withdraw report</span>
                </button>
              </>
            )}
          </div>
        </div>

        {savedBanner && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] text-emerald-900"
          >
            <span>Your report details have been updated.</span>
            <button
              type="button"
              onClick={() => setSavedBanner(false)}
              className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
              aria-label="Dismiss update confirmation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-[-0.02em] text-slate-900 sm:text-[30px]">
          {report.title}
        </h1>
        <p className="mt-1 text-[15px] text-slate-600">
          {report.category} · {formatLocationLine(report.building, report.roomOrDetail)}
        </p>

        {/* Responsive order: Mobile shows Progress first (E2/E3), Tablet/Desktop shows Details left + Progress right (T5/D6) */}
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-12">
          <section
            aria-labelledby="progress-heading"
            className="order-1 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 md:order-2 md:col-span-5"
          >
            <h2
              id="progress-heading"
              className="text-[12px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Progress
            </h2>
            <div className="mt-4">
              <VerticalTimeline currentStatus={report.status} timeline={report.timeline} />
            </div>

            {report.status === 'Resolved' && (
              <div className="mt-6 border-t border-slate-100 pt-4 print:hidden">
                <p className="text-[13px] text-slate-600">
                  Is this problem happening again? Resolved reports are not reopened.
                </p>
                <Link
                  to="/report"
                  className="mt-3 inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
                >
                  Report another problem
                </Link>
              </div>
            )}
          </section>

          <div className="order-2 space-y-5 md:order-1 md:col-span-7">
            <section
              aria-labelledby="details-heading"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
            >
              <h2
                id="details-heading"
                className="text-[12px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Details
              </h2>

              <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] font-medium text-slate-500">Category</dt>
                  <dd className="mt-0.5 text-[14px] font-medium text-slate-900">
                    {report.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-medium text-slate-500">Location</dt>
                  <dd className="mt-0.5 text-[14px] font-medium text-slate-900">
                    {formatLocationLine(report.building, report.roomOrDetail)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-medium text-slate-500">Submitted</dt>
                  <dd className="mt-0.5 text-[14px] text-slate-900">{report.submittedAt}</dd>
                </div>
                {report.resolvedAt && (
                  <div>
                    <dt className="text-[12px] font-medium text-slate-500">Resolved</dt>
                    <dd className="mt-0.5 text-[14px] text-slate-900">{report.resolvedAt}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[12px] font-medium text-slate-500">Reference</dt>
                  <dd className="mt-0.5 text-[14px] font-medium text-slate-900">
                    {report.reference}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="description-heading"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
            >
              <h2
                id="description-heading"
                className="text-[12px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Description
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-slate-800">
                {report.description}
              </p>
            </section>

            {report.status === 'Resolved' &&
              report.studentPhotos.length > 0 &&
              report.maintenancePhotos.length > 0 && (
                <section
                  aria-labelledby="before-after-heading"
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
                >
                  <h2
                    id="before-after-heading"
                    className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Before &amp; after comparison
                  </h2>
                  <BeforeAfterComparison
                    beforePhotos={report.studentPhotos}
                    afterPhotos={report.maintenancePhotos}
                    onOpenBefore={(index) =>
                      setLightbox({
                        photos: report.studentPhotos,
                        index,
                        label: 'Before · Reported',
                      })
                    }
                    onOpenAfter={(index) =>
                      setLightbox({
                        photos: report.maintenancePhotos,
                        index,
                        label: 'After · Resolved',
                      })
                    }
                  />
                </section>
              )}

            <section
              aria-labelledby="student-photos-heading"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
            >
              <h2
                id="student-photos-heading"
                className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Your photos
              </h2>
              <PhotoGalleryGrid
                photos={report.studentPhotos}
                emptyLabel="No photos were added with this report."
                onSelectIndex={(index) =>
                  setLightbox({ photos: report.studentPhotos, index, label: 'Before · Reported' })
                }
              />
            </section>

            {report.status === 'Resolved' && (
              <section
                aria-labelledby="maintenance-photos-heading"
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
              >
                <h2
                  id="maintenance-photos-heading"
                  className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-slate-500"
                >
                  Photos from maintenance
                </h2>
                <PhotoGalleryGrid
                  photos={report.maintenancePhotos}
                  emptyLabel="No completion photos were uploaded."
                  onSelectIndex={(index) =>
                    setLightbox({
                      photos: report.maintenancePhotos,
                      index,
                      label: 'After · Resolved',
                    })
                  }
                />
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Shared accessible photo gallery lightbox */}
      <PhotoLightbox
        state={lightbox}
        onChangeIndex={(nextIndex) =>
          setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))
        }
        onClose={() => setLightbox(null)}
      />

      {/* Edit Submitted report modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit report details"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setEditOpen(false)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold text-slate-900">Edit report details</h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit dialog"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-[13px] text-slate-600">
              Updates are allowed while your report status is Submitted.
            </p>

            {actionError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800"
              >
                {actionError}
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="edit-building" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Building
                </label>
                <select
                  id="edit-building"
                  value={editBuilding}
                  onChange={(e) => setEditBuilding(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[14px] text-slate-900 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                >
                  {availableBuildings.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-room" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Room or detail
                </label>
                <input
                  id="edit-room"
                  type="text"
                  value={editRoom}
                  onChange={(e) => setEditRoom(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[14px] text-slate-900 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                />
              </div>
              <div>
                <label htmlFor="edit-description" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[14px] text-slate-900 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusy}
                className="h-10 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc] disabled:opacity-60"
              >
                {actionBusy ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Withdraw confirmation modal */}
      {withdrawOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Withdraw report confirmation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setWithdrawOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-[18px] font-bold text-slate-900">Withdraw {report.reference}?</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
              This will permanently remove your submitted report before maintenance begins reviewing
              it. This action cannot be undone.
            </p>
            {actionError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800"
              >
                {actionError}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWithdrawOpen(false)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep report
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleWithdraw()}
                className="h-10 rounded-lg bg-red-600 px-4 text-[13px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {actionBusy ? 'Withdrawing…' : 'Withdraw report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

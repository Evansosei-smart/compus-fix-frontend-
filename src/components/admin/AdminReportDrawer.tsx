import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ChevronDown, History, Image as ImageIcon, X } from 'lucide-react';
import { CORE_STATUSES, type ReportStatus } from '../../types/campusfix';
import type { AdminReport, AdminStaffMember } from '../../types/admin';
import { useAdmin } from '../../context/AdminContext';
import {
  BeforeAfterComparison,
  PhotoLightbox,
  type LightboxState,
} from '../common/PhotoLightbox';
import { PriorityIndicator } from '../common/PriorityIndicator';
import { VerticalTimeline } from '../common/ProgressStepper';
import { StatusBadge } from '../common/StatusBadge';
import {
  BACKDROP_MOTION,
  EASE_OUT_EXPO,
  MODAL_MOTION,
  SPRING_PANEL,
} from '../motion/MotionPrimitives';

export type AdminDrawerMode = 'detail' | 'assign' | 'status';

interface AdminReportDrawerProps {
  report: AdminReport;
  mode: AdminDrawerMode;
  staff: AdminStaffMember[];
  onClose: () => void;
  onChangeMode: (mode: AdminDrawerMode) => void;
  onAssign: (reportId: string, staffId: string, note: string) => void;
  onUpdateStatus: (reportId: string, status: ReportStatus, publicUpdate: string) => void;
}

/**
 * Unified Report Detail, Assign Report, and Update Status panel matching Figma PDF 3:
 * - Detail: Pages 3 (Desktop), 11 (Tablet), 19 (Mobile)
 * - Assign: Pages 4 (Desktop), 12 (Tablet), 20 (Mobile)
 * - Update status: Pages 5 (Desktop), 13 (Tablet), 21 (Mobile)
 */
export function AdminReportDrawer({
  report,
  mode,
  staff,
  onClose,
  onChangeMode,
  onAssign,
  onUpdateStatus,
}: AdminReportDrawerProps) {
  const [selectedStaffId, setSelectedStaffId] = useState<string>(report.assignedStaffId ?? '');
  const [assignmentNote, setAssignmentNote] = useState<string>(report.assignmentNote ?? '');
  const [assignError, setAssignError] = useState<string | null>(null);

  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [publicUpdate, setPublicUpdate] = useState<string>('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const studentPhotos = report.studentPhotos ?? [];
  const maintenancePhotos = report.maintenancePhotos ?? [];

  useEffect(() => {
    setSelectedStaffId(report.assignedStaffId ?? '');
    setAssignmentNote(report.assignmentNote ?? '');
    setAssignError(null);
    setSelectedStatus('');
    setPublicUpdate('');
    setStatusError(null);
    setLightbox(null);
  }, [report.id, report.assignedStaffId, report.assignmentNote, mode]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lightbox) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose, lightbox]);

  const handleAssignSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStaffId) {
      setAssignError('Choose a maintenance staff member.');
      return;
    }
    setAssignError(null);
    onAssign(report.id, selectedStaffId, assignmentNote);
    onChangeMode('detail');
  };

  const handleStatusSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStatus) {
      setStatusError('Select a status.');
      return;
    }
    setStatusError(null);
    onUpdateStatus(report.id, selectedStatus as ReportStatus, publicUpdate);
    onChangeMode('detail');
  };

  // Floating centered modal/sheet for Assign Report on Tablet/Desktop (Pages 4 & 12),
  // full-screen view on Mobile (Page 20).
  if (mode === 'assign') {
    return (
      <motion.div
        {...BACKDROP_MOTION}
        className="fixed inset-0 z-50 flex items-stretch justify-center bg-slate-900/45 md:items-center md:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-report-title"
      >
        <div
          className="hidden md:fixed md:inset-0 md:block"
          onClick={onClose}
          aria-hidden="true"
        />
        <motion.div
          {...MODAL_MOTION}
          className="relative z-10 flex w-full flex-col overflow-y-auto bg-white md:max-h-[90vh] md:max-w-[520px] md:rounded-2xl md:border md:border-slate-200 md:shadow-xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 md:px-6 md:py-5">
            <div>
              <button
                type="button"
                onClick={() => onChangeMode('detail')}
                className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#113569] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to report</span>
              </button>
              <h2
                id="assign-report-title"
                className="text-[22px] font-bold tracking-[-0.02em] text-slate-900"
              >
                Assign report
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assign report panel"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 md:flex"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleAssignSubmit} className="flex flex-1 flex-col" noValidate>
            <div className="flex-1 space-y-5 px-5 py-5 md:px-6">
              {/* Summary card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-semibold text-slate-900">{report.title}</h3>
                    <p className="mt-1 text-[13px] text-slate-600">
                      {report.reference} · {report.building} · {report.roomOrDetail}
                    </p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>
              </div>

              {/* Maintenance staff select */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="assign-staff-select"
                    className="text-[14px] font-medium text-slate-900"
                  >
                    Maintenance staff
                  </label>
                  <span className="text-[12px] text-slate-500">Required</span>
                </div>
                <div className="relative">
                  <select
                    id="assign-staff-select"
                    value={selectedStaffId}
                    onChange={(e) => {
                      setSelectedStaffId(e.target.value);
                      if (assignError) setAssignError(null);
                    }}
                    aria-invalid={Boolean(assignError)}
                    className={`h-11 w-full appearance-none rounded-lg border bg-white pl-3.5 pr-9 text-[14px] text-slate-900 focus:outline-none focus:ring-2 ${
                      assignError
                        ? 'border-red-400 focus:ring-red-200'
                        : 'border-slate-300 focus:border-[#1d5cf6] focus:ring-blue-100'
                    }`}
                  >
                    <option value="">Select maintenance staff</option>
                    {staff.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.fullName} · {member.team}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
                {assignError ? (
                  <p className="mt-1.5 text-[12px] text-red-700">{assignError}</p>
                ) : (
                  <p className="mt-1.5 text-[12px] text-slate-500">
                    Choose the person who will receive the assignment.
                  </p>
                )}
              </div>

              {/* Assignment note */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="assign-note-input"
                    className="text-[14px] font-medium text-slate-900"
                  >
                    Assignment note
                  </label>
                  <span className="text-[12px] text-slate-500">Optional</span>
                </div>
                <textarea
                  id="assign-note-input"
                  rows={3}
                  value={assignmentNote}
                  onChange={(e) => setAssignmentNote(e.target.value)}
                  placeholder="Add access or scheduling details"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1.5 text-[12px] text-slate-500">
                  Visible to maintenance staff only.
                </p>
              </div>

              <p className="text-[13px] text-slate-600">
                Sending the assignment moves this report to Assigned.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end md:px-6">
              <button
                type="button"
                onClick={() => onChangeMode('detail')}
                className="flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex h-11 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Assign report
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    );
  }

  // Right slide-over drawer on Tablet/Desktop (Pages 3, 5, 11, 13),
  // full-screen page on Mobile (Pages 19, 21).
  return (
    <motion.div
      {...BACKDROP_MOTION}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-drawer-title"
    >
      <div className="hidden flex-1 md:block" onClick={onClose} aria-hidden="true" />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={SPRING_PANEL}
        className="relative flex h-full w-full flex-col bg-white shadow-2xl md:max-w-[460px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 md:px-6">
          <div className="flex min-w-0 items-start gap-2.5">
            <button
              type="button"
              onClick={mode === 'status' ? () => onChangeMode('detail') : onClose}
              aria-label={mode === 'status' ? 'Back to report details' : 'Back to reports'}
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h2
                id="report-drawer-title"
                className="truncate text-[20px] font-bold tracking-[-0.02em] text-slate-900"
              >
                {report.title}
              </h2>
              <p className="mt-0.5 text-[13px] font-medium text-slate-500">{report.reference}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report drawer"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 md:flex"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6">
          {/* Status + Priority */}
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={report.status} />
            <PriorityIndicator priority={report.priority} />
          </div>

          {/* Details grid */}
          <section className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Details
            </h3>
            <dl className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-[14px]">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-slate-500">Category</dt>
                <dd className="font-medium text-slate-900">{report.category}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-slate-500">Location</dt>
                <dd className="text-right font-medium text-slate-900">
                  {report.building} · {report.roomOrDetail}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-slate-500">Submitted</dt>
                <dd className="font-medium text-slate-900">{report.submittedLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-slate-500">Assigned to</dt>
                <dd
                  className={
                    report.assignedStaffName
                      ? 'font-medium text-slate-900'
                      : 'font-medium text-slate-500'
                  }
                >
                  {report.assignedStaffName ?? 'Not assigned'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Description */}
          <section className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Description
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-700">
              {report.description}
            </p>
          </section>

          <AnimatePresence mode="wait" initial={false}>
            {mode === 'detail' ? (
              <motion.div
                key="drawer-detail"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              >
                {(studentPhotos.length > 0 || maintenancePhotos.length > 0) && (
                  <section className="mt-6">
                    <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      Photos
                    </h3>
                    {studentPhotos.length > 0 && maintenancePhotos.length > 0 ? (
                      <BeforeAfterComparison
                        beforePhotos={studentPhotos}
                        afterPhotos={maintenancePhotos}
                        onOpenBefore={(index) =>
                          setLightbox({
                            photos: studentPhotos,
                            index,
                            label: 'Before · Reported',
                          })
                        }
                        onOpenAfter={(index) =>
                          setLightbox({
                            photos: maintenancePhotos,
                            index,
                            label: 'After · Resolved',
                          })
                        }
                      />
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {(studentPhotos.length > 0 ? studentPhotos : maintenancePhotos).map(
                          (photo, index, list) => {
                            const label =
                              studentPhotos.length > 0 ? 'Before · Reported' : 'After · Resolved';
                            return (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() => setLightbox({ photos: list, index, label })}
                                aria-label={`View photo ${photo.name}`}
                                className="group aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition-colors hover:border-[#bfdbfe]"
                              >
                                {photo.dataUrl ? (
                                  <img
                                    src={photo.dataUrl}
                                    alt={photo.name}
                                    className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                                    <ImageIcon className="h-5 w-5" aria-hidden="true" />
                                  </div>
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    )}
                  </section>
                )}

                <section className="mt-6">
                  <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Status history
                  </h3>
                  <VerticalTimeline currentStatus={report.status} timeline={report.timeline} />
                </section>

                <ReportAuditSection reference={report.reference} />
              </motion.div>
            ) : (
              <motion.form
                key="drawer-status"
                id="admin-update-status-form"
                onSubmit={handleStatusSubmit}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="mt-6 space-y-4 border-t border-slate-200 pt-5"
                noValidate
              >
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  Update status
                </h3>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="admin-status-select"
                      className="text-[14px] font-medium text-slate-900"
                    >
                      Status
                    </label>
                    <span className="text-[12px] text-slate-500">Required</span>
                  </div>
                  <div className="relative">
                    <select
                      id="admin-status-select"
                      value={selectedStatus}
                      onChange={(e) => {
                        setSelectedStatus(e.target.value);
                        if (statusError) setStatusError(null);
                      }}
                      aria-invalid={Boolean(statusError)}
                      className={`h-11 w-full appearance-none rounded-lg border bg-white pl-3.5 pr-9 text-[14px] text-slate-900 focus:outline-none focus:ring-2 ${
                        statusError
                          ? 'border-red-400 focus:ring-red-200'
                          : 'border-slate-300 focus:border-[#1d5cf6] focus:ring-blue-100'
                      }`}
                    >
                      <option value="">Select a status</option>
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
                  {statusError ? (
                    <p className="mt-1.5 text-[12px] text-red-700">{statusError}</p>
                  ) : (
                    <p className="mt-1.5 text-[12px] text-slate-500">
                      Current status: {report.status}.
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="admin-public-update"
                      className="text-[14px] font-medium text-slate-900"
                    >
                      Public update
                    </label>
                    <span className="text-[12px] text-slate-500">Optional</span>
                  </div>
                  <textarea
                    id="admin-public-update"
                    rows={3}
                    value={publicUpdate}
                    onChange={(e) => setPublicUpdate(e.target.value)}
                    placeholder="Add a short update the reporter can read"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1.5 text-[12px] text-slate-500">
                    Visible to the person who reported the issue.
                  </p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-5 py-4 md:px-6">
          {mode === 'detail' ? (
            <>
              <button
                type="button"
                onClick={() => onChangeMode('assign')}
                className="flex h-11 flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[14px] font-medium text-slate-800 hover:bg-slate-50"
              >
                Assign
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('status')}
                className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Update status
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onChangeMode('detail')}
                className="flex h-11 flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[14px] font-medium text-slate-800 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="admin-update-status-form"
                className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Save changes
              </button>
            </>
          )}
        </div>
      </motion.div>

      <PhotoLightbox
        state={lightbox}
        onChangeIndex={(nextIndex) =>
          setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))
        }
        onClose={() => setLightbox(null)}
      />
    </motion.div>
  );
}

function ReportAuditSection({ reference }: { reference: string }) {
  const { auditLog } = useAdmin();
  const entries = auditLog.filter((entry) => entry.target === reference);

  return (
    <section className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex items-center gap-1.5">
        <History className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          Audit trail ({entries.length})
        </h3>
      </div>
      {entries.length === 0 ? (
        <p className="mt-2 text-[13px] text-slate-500">No admin actions recorded yet.</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[12px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-800">{entry.action}</span>
                <span className="text-slate-500">{entry.timestamp}</span>
              </div>
              <p className="mt-0.5 text-slate-600">{entry.details}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                By {entry.actorName} ({entry.actorRole})
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

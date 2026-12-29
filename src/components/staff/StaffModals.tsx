import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, X, XCircle } from 'lucide-react';
import { PHOTO_RULES, type RejectedPhotoFile, type ReportPhoto } from '../../types/campusfix';
import { validatePhotoFiles } from '../../utils/campusfix';
import { BACKDROP_MOTION, MODAL_MOTION } from '../motion/MotionPrimitives';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

interface DeclineModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Exact "Decline this assignment?" modal / bottom sheet from Maintenance Staff PDF
 * Pages 6 (Desktop), 13 (Tablet), and 18 (Mobile).
 */
export function DeclineAssignmentModal({ open, onCancel, onConfirm }: DeclineModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          {...BACKDROP_MOTION}
          role="dialog"
          aria-modal="true"
          aria-labelledby="decline-modal-title"
          onClick={onCancel}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 sm:items-center sm:p-4"
        >
          <motion.div
            {...MODAL_MOTION}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-2xl border border-slate-200 bg-white px-5 pb-6 pt-3 shadow-2xl sm:max-w-[460px] sm:rounded-2xl sm:p-6"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />

            <div className="flex items-start justify-between gap-4">
              <h2 id="decline-modal-title" className="text-[19px] font-bold text-slate-900">
                Decline this assignment?
              </h2>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close dialog"
                className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2.5 text-[14px] leading-relaxed text-slate-600">
              This job will go back to the administrator for reassignment. Its report status will not
              change.
            </p>

            {/* Mobile stacks red action on top; Tablet/Desktop shows Cancel left, Decline right */}
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onCancel}
                className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="h-11 rounded-lg bg-[#dc2626] px-5 text-[14px] font-medium text-white transition-all hover:bg-[#b91c1c] active:scale-[0.98]"
              >
                Decline assignment
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ResolveModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: (note: string, photos: ReportPhoto[]) => void;
}

/**
 * Exact "Mark as resolved?" modal / bottom sheet from Maintenance Staff PDF
 * Pages 7 (Desktop), 14 (Tablet), and 19 (Mobile).
 */
export function MarkResolvedModal({ open, onCancel, onConfirm }: ResolveModalProps) {
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState<ReportPhoto[]>([]);
  const [rejected, setRejected] = useState<RejectedPhotoFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setNote('');
      setPhotos([]);
      setRejected([]);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onCancel]);

  const isAtLimit = photos.length >= PHOTO_RULES.maxCount;

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const list = event.target.files;
    if (!list || list.length === 0) return;

    const result = validatePhotoFiles(
      Array.from(list),
      photos.length,
      (idx) => `staff-rej-${Date.now()}-${idx}`
    );

    if (result.rejected.length > 0) {
      setRejected((prev) => [...result.rejected, ...prev]);
    }
    if (result.accepted.length > 0) {
      const processed: ReportPhoto[] = [];
      const readFailures: RejectedPhotoFile[] = [];
      await Promise.all(
        result.accepted.map(async (file, idx) => {
          try {
            const dataUrl = await readFileAsDataUrl(file);
            processed.push({
              id: `res-photo-${Date.now()}-${idx}`,
              name: file.name,
              size: file.size,
              type: file.type,
              dataUrl,
            });
          } catch {
            readFailures.push({
              id: `staff-rej-read-${Date.now()}-${idx}`,
              name: file.name,
              reason: 'Could not read this file. Try another image.',
            });
          }
        })
      );
      if (readFailures.length > 0) {
        setRejected((prev) => [...readFailures, ...prev]);
      }
      if (processed.length > 0) {
        setPhotos((prev) => [...prev, ...processed]);
      }
    }
    event.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          {...BACKDROP_MOTION}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resolve-modal-title"
          onClick={onCancel}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 sm:items-center sm:p-4"
        >
          <motion.div
            {...MODAL_MOTION}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white px-5 pb-6 pt-3 shadow-2xl sm:max-w-[480px] sm:rounded-2xl sm:p-6"
          >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <h2 id="resolve-modal-title" className="text-[20px] font-bold text-slate-900">
            Mark as resolved?
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
          Confirm that the problem is fixed. A resolution note and photo evidence are both optional.
        </p>

        {/* Resolution note */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="resolution-note" className="text-[14px] font-medium text-slate-900">
              Resolution note
            </label>
            <span className="text-[12px] text-slate-500">Optional</span>
          </div>
          <textarea
            id="resolution-note"
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Describe what was done"
            className="w-full rounded-lg border border-slate-400 p-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <p className="mt-1.5 text-[12px] text-slate-500">
            Visible to the student who reported the issue.
          </p>
        </div>

        {/* Photos */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[14px] font-medium text-slate-900">Photos</span>
            <span className="text-[12px] text-slate-500">Optional · up to 5</span>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={(e) => void handleFiles(e)}
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => void handleFiles(e)}
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
          />

          <div className="rounded-xl border border-dashed border-slate-400 bg-white px-4 py-5 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#eff6ff] text-[#113569]">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-2.5 text-[14px] font-semibold text-slate-900">Add photos</p>
            <p className="mt-0.5 text-[13px] text-slate-600">
              Take a photo or choose one from your library.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={isAtLimit}
                onClick={() => cameraInputRef.current?.click()}
                className="h-11 w-full rounded-lg border border-slate-400 bg-white text-[14px] font-medium text-[#113569] hover:bg-slate-50 disabled:opacity-50"
              >
                Take photo
              </button>
              <button
                type="button"
                disabled={isAtLimit}
                onClick={() => fileInputRef.current?.click()}
                className="h-11 w-full rounded-lg border border-slate-400 bg-white text-[14px] font-medium text-[#113569] hover:bg-slate-50 disabled:opacity-50"
              >
                Choose from library
              </button>
            </div>

            <p className="mt-3 text-[11px] text-slate-500">
              JPEG, PNG or WebP · up to 10 MB each · up to 5 photos
            </p>
          </div>

          {rejected.length > 0 && (
            <div className="mt-3 space-y-2" role="alert">
              {rejected.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px]"
                >
                  <div className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                    <span className="text-red-800">
                      <strong>{item.name}:</strong> {item.reason}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRejected((prev) => prev.filter((r) => r.id !== item.id))}
                    aria-label={`Dismiss error for ${item.name}`}
                    className="text-red-600 hover:text-red-900"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {photos.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                >
                  {photo.dataUrl && (
                    <img src={photo.dataUrl} alt={photo.name} className="h-full w-full object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                    aria-label={`Remove ${photo.name}`}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/75 text-white"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <p className="mt-3 text-[12px] leading-relaxed text-slate-600">
            Camera access is only requested when you choose Take photo. Photos are used to help
            staff find and fix the problem.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(note, photos)}
            className="h-11 rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-all hover:bg-[#1749cc] active:scale-[0.98]"
          >
            Mark resolved
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

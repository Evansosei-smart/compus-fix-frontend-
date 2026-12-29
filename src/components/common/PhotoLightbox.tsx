import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';
import type { ReportPhoto } from '../../types/campusfix';
import { BACKDROP_MOTION, EASE_OUT_EXPO, MODAL_MOTION } from '../motion/MotionPrimitives';

export interface LightboxState {
  photos: ReportPhoto[];
  index: number;
  label?: string;
}

interface PhotoLightboxProps {
  state: LightboxState | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

/**
 * Full-screen accessible photo lightbox with keyboard navigation
 * (Escape to close, ArrowLeft / ArrowRight to step between images).
 */
export function PhotoLightbox({ state, onChangeIndex, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    if (!state) return;
    const total = state.photos.length;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      } else if (total > 1 && event.key === 'ArrowRight') {
        event.preventDefault();
        onChangeIndex((state.index + 1) % total);
      } else if (total > 1 && event.key === 'ArrowLeft') {
        event.preventDefault();
        onChangeIndex((state.index - 1 + total) % total);
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [state, onChangeIndex, onClose]);

  const currentPhoto = state?.photos[state.index];
  const total = state?.photos.length ?? 0;

  return (
    <AnimatePresence>
      {state && currentPhoto && (
        <motion.div
          {...BACKDROP_MOTION}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo preview: ${currentPhoto.name}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-[2px] print:hidden"
          onClick={onClose}
        >
          <motion.div
            {...MODAL_MOTION}
            className="relative w-full max-w-[760px] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {state.label && (
                    <span className="inline-flex items-center rounded-md bg-[#eff6ff] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#1d4ed8]">
                      {state.label}
                    </span>
                  )}
                  <p className="truncate text-[14px] font-semibold text-slate-900">
                    {currentPhoto.name}
                  </p>
                </div>
                <p className="mt-0.5 text-[12px] text-slate-500">
                  {state.index + 1} of {total}
                  {total > 1 ? ' · Use arrow keys to navigate' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close photo preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-xl bg-slate-900/5">
              {total > 1 && (
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => onChangeIndex((state.index - 1 + total) % total)}
                  className="absolute left-2.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm transition-transform hover:scale-105 hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${currentPhoto.id}-${state.index}`}
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  className="flex w-full items-center justify-center"
                >
                  {currentPhoto.dataUrl ? (
                    <img
                      src={currentPhoto.dataUrl}
                      alt={currentPhoto.name}
                      className="max-h-[70vh] w-full rounded-xl object-contain"
                    />
                  ) : (
                    <div className="flex h-64 w-full flex-col items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                      <ImageIcon className="h-10 w-10" aria-hidden="true" />
                      <p className="mt-2 text-[13px] font-medium text-slate-600">
                        {currentPhoto.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-slate-500">
                        Sample photo placeholder
                      </p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {total > 1 && (
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => onChangeIndex((state.index + 1) % total)}
                  className="absolute right-2.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-sm transition-transform hover:scale-105 hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface BeforeAfterComparisonProps {
  beforePhotos: ReportPhoto[];
  afterPhotos: ReportPhoto[];
  onOpenBefore: (index: number) => void;
  onOpenAfter: (index: number) => void;
}

/**
 * Side-by-side Before / After photo comparison card rendered when both
 * reported issue photos and maintenance resolution photos are available.
 */
export function BeforeAfterComparison({
  beforePhotos,
  afterPhotos,
  onOpenBefore,
  onOpenAfter,
}: BeforeAfterComparisonProps) {
  if (beforePhotos.length === 0 || afterPhotos.length === 0) return null;

  const before = beforePhotos[0];
  const after = afterPhotos[0];

  const renderTile = (
    photo: ReportPhoto,
    badge: string,
    badgeTone: 'before' | 'after',
    onClick: () => void,
    count: number
  ) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${badge.toLowerCase()} photo: ${photo.name}`}
      className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left transition-all hover:border-[#bfdbfe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
    >
      {photo.dataUrl ? (
        <img
          src={photo.dataUrl}
          alt={`${badge}: ${photo.name}`}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-slate-400">
          <ImageIcon className="h-6 w-6" aria-hidden="true" />
          <span className="max-w-full truncate text-[12px] font-medium text-slate-600">
            {photo.name}
          </span>
        </div>
      )}
      <span
        className={`absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-sm ${
          badgeTone === 'after'
            ? 'bg-emerald-700 text-white'
            : 'bg-slate-900/80 text-white'
        }`}
      >
        {badge}
      </span>
      {count > 1 && (
        <span className="absolute bottom-2 right-2 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
          +{count - 1} more
        </span>
      )}
    </button>
  );

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {renderTile(before, 'Before', 'before', () => onOpenBefore(0), beforePhotos.length)}
      {renderTile(after, 'After', 'after', () => onOpenAfter(0), afterPhotos.length)}
    </div>
  );
}

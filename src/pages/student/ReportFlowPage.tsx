import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Armchair,
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  DoorOpen,
  Droplets,
  ImagePlus,
  Info,
  Lightbulb,
  Loader2,
  MapPin,
  MoreHorizontal,
  Sparkles,
  Thermometer,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { CampusMap } from '../../components/common/CampusMap';
import { AppShell } from '../../components/layout/AppShell';
import {
  AnimatedInlineMessage,
  EASE_OUT_EXPO,
} from '../../components/motion/MotionPrimitives';
import { NearbyReportCard } from '../../components/reports/NearbyReportCard';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { useReports } from '../../context/ReportsContext';
import { useToast } from '../../context/ToastContext';
import {
  CAMPUS_BUILDINGS,
  MAINTENANCE_CATEGORIES,
  PHOTO_RULES,
  type RejectedPhotoFile,
  type ReportPhoto,
} from '../../types/campusfix';
import {
  findSimilarReports,
  formatLocationLine,
  validatePhotoFiles,
} from '../../utils/campusfix';

const FORM_STEPS = [
  { id: 1, label: 'Category' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Location' },
  { id: 4, label: 'Photos' },
  { id: 5, label: 'Review' },
];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Plumbing: <Droplets className="h-5 w-5" aria-hidden="true" />,
  Electrical: <Zap className="h-5 w-5" aria-hidden="true" />,
  Lighting: <Lightbulb className="h-5 w-5" aria-hidden="true" />,
  'Heating and cooling': <Thermometer className="h-5 w-5" aria-hidden="true" />,
  'Doors and windows': <DoorOpen className="h-5 w-5" aria-hidden="true" />,
  Furniture: <Armchair className="h-5 w-5" aria-hidden="true" />,
  Cleaning: <Sparkles className="h-5 w-5" aria-hidden="true" />,
  Other: <MoreHorizontal className="h-5 w-5" aria-hidden="true" />,
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Five-step Student Report Submission Flow matching Figma Stage C:
 * C1 (Category), C2/C2e (Details), C3/C3e/T3/D3 (Location + similar reports),
 * C4/C4b/C4c (Photos with real validation), C5/C5b/C5c/D4 (Review & Submit).
 */
export function ReportFlowPage() {
  const { user } = useAuth();
  const { buildings } = useAdmin();
  const { showToast } = useToast();
  const availableBuildings = buildings.length > 0 ? buildings : CAMPUS_BUILDINGS;
  const {
    allReports,
    draft,
    draftStep,
    hasSavedDraft,
    updateDraft,
    setDraftStep,
    discardDraft,
    submitReport,
    toggleMeToo,
    openSignInPrompt,
  } = useReports();
  const navigate = useNavigate();

  const [step, setStepLocal] = useState(draftStep || 1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [showRestoredBanner, setShowRestoredBanner] = useState(hasSavedDraft);
  const setStep = (next: number | ((prev: number) => number)) => {
    const value = typeof next === 'function' ? next(step) : next;
    setStepDirection(value >= step ? 1 : -1);
    setStepLocal(value);
    setDraftStep(value);
  };
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [rejectedPhotos, setRejectedPhotos] = useState<RejectedPhotoFile[]>([]);
  const [hideSimilar, setHideSimilar] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const similarMatches = useMemo(
    () => findSimilarReports(allReports, draft.category, draft.building, user?.id ?? null),
    [allReports, draft.category, draft.building, user?.id]
  );

  const currentStepMeta = FORM_STEPS[step - 1];
  const isAtPhotoLimit = draft.photos.length >= PHOTO_RULES.maxCount;

  const handleNext = () => {
    setSubmitError(null);
    if (step === 1) {
      if (!draft.category) {
        setCategoryError('Choose a category to continue.');
        return;
      }
      setCategoryError(null);
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!draft.description.trim()) {
        setDetailsError('Describe the problem before continuing.');
        return;
      }
      setDetailsError(null);
      setStep(3);
      return;
    }

    if (step === 3) {
      if (!draft.building) {
        setLocationError('Choose a building or area.');
        return;
      }
      setLocationError(null);
      setStep(4);
      return;
    }

    if (step === 4) {
      setStep(5);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (step > 1) {
      setStep((prev) => prev - 1);
    } else {
      navigate('/reports');
    }
  };

  const handlePhotoSelection = async (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const { accepted, rejected } = validatePhotoFiles(
      files,
      draft.photos.length,
      (index) => `rej-${Date.now()}-${index}`
    );

    if (rejected.length > 0) {
      setRejectedPhotos((prev) => [...rejected, ...prev]);
    }

    if (accepted.length > 0) {
      const processed: ReportPhoto[] = [];
      const readFailures: RejectedPhotoFile[] = [];
      await Promise.all(
        accepted.map(async (file, index) => {
          try {
            const dataUrl = await readFileAsDataUrl(file);
            processed.push({
              id: `photo-${Date.now()}-${index}`,
              name: file.name,
              size: file.size,
              type: file.type,
              dataUrl,
            });
          } catch {
            readFailures.push({
              id: `rej-read-${Date.now()}-${index}`,
              name: file.name,
              reason: 'Could not read this file. Try choosing another image.',
            });
          }
        })
      );
      if (readFailures.length > 0) {
        setRejectedPhotos((prev) => [...readFailures, ...prev]);
      }
      if (processed.length > 0) {
        updateDraft({ photos: [...draft.photos, ...processed] });
      }
    }

    // Reset input so choosing the same file again triggers onChange.
    event.target.value = '';
  };

  const handleRemovePhoto = (id: string) => {
    updateDraft({ photos: draft.photos.filter((p) => p.id !== id) });
  };

  const handleMeToo = async (reportId: string) => {
    const res = await toggleMeToo(reportId);
    if (!res.ok && res.reason === 'auth_required') {
      openSignInPrompt('/report');
    }
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!draft.category || !draft.description.trim() || !draft.building) {
      setSubmitError(
        'We could not submit your report. Please review the required fields and try again.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitReport(draft);
      showToast(`Report ${created.reference} submitted.`);
      navigate(`/reports/${encodeURIComponent(created.id)}/submitted`, { replace: true });
    } catch {
      setSubmitError(
        'We could not submit your report. Your answers are saved. Check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell hideBottomTabs>
      <div className="mx-auto max-w-[1080px] px-4 pt-5 pb-28 sm:px-6 sm:pt-7 md:pb-12 lg:px-8">
        {/* Top contextual back link matching C1–C5 / T3 / D3 / D4 */}
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1b3a6b] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Report a problem</span>
        </Link>

        <AnimatePresence>
          {showRestoredBanner && (
            <AnimatedInlineMessage
              role="status"
              className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2.5 text-[13px] text-[#1e3a8a]"
            >
              <span className="flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
                <span>Saved draft restored — your previous answers are ready to continue.</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  discardDraft();
                  setStepDirection(-1);
                  setStepLocal(1);
                  setShowRestoredBanner(false);
                  showToast('Draft discarded.', 'info');
                }}
                className="rounded-md border border-[#bfdbfe] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#1d4ed8] transition-colors hover:bg-blue-50"
              >
                Discard draft
              </button>
            </AnimatedInlineMessage>
          )}
        </AnimatePresence>

        {/* Mobile step indicator bar */}
        <div className="mt-5 md:hidden">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-slate-900">{currentStepMeta.label}</span>
            <span className="text-slate-500">Step {step} of 5</span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1.5" aria-hidden="true">
            {FORM_STEPS.map((item) => (
              <span
                key={item.id}
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  item.id <= step ? 'bg-[#1d5cf6]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Tablet & Desktop numbered 5-step progress indicator (T3 / D3 / D4) */}
        <ol
          aria-label="Report form steps"
          className="mt-6 hidden items-center justify-between gap-2 md:flex"
        >
          {FORM_STEPS.map((item, idx) => {
            const isCompleted = item.id < step;
            const isCurrent = item.id === step;
            return (
              <li
                key={item.id}
                className={`flex items-center ${idx < FORM_STEPS.length - 1 ? 'flex-1' : ''}`}
              >
                <button
                  type="button"
                  disabled={item.id > step}
                  onClick={() => item.id <= step && setStep(item.id)}
                  className={`flex items-center gap-2 text-[13px] whitespace-nowrap disabled:cursor-default ${
                    isCurrent
                      ? 'font-semibold text-slate-900'
                      : isCompleted
                        ? 'font-medium text-[#1d4ed8] hover:underline'
                        : 'font-medium text-slate-500'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                      isCompleted
                        ? 'bg-[#1d5cf6] text-white'
                        : isCurrent
                          ? 'bg-[#1d5cf6] text-white'
                          : 'border border-slate-300 bg-white text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5 stroke-[2.75]" /> : item.id}
                  </span>
                  <span>{item.label}</span>
                </button>
                {idx < FORM_STEPS.length - 1 && (
                  <span
                    className={`mx-3 h-[2px] flex-1 ${
                      item.id < step ? 'bg-[#1d5cf6]' : 'bg-slate-200'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`report-step-${step}`}
          initial={{ opacity: 0, x: stepDirection * 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: stepDirection * -14 }}
          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
        >
        {/* STEP 1 — CATEGORY (C1) */}
        {step === 1 && (
          <div className="mx-auto mt-7 max-w-[600px]">
            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[26px]">
              What is the problem?
            </h1>
            <p className="mt-1.5 text-[14px] text-slate-600">
              Choose the category that best describes the issue.
            </p>

            {categoryError && (
              <p role="alert" className="mt-3 text-[13px] font-medium text-red-700">
                {categoryError}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4" role="radiogroup" aria-label="Maintenance category">
              {MAINTENANCE_CATEGORIES.map((category) => {
                const selected = draft.category === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      updateDraft({ category });
                      setCategoryError(null);
                      setHideSimilar(false);
                    }}
                    className={`flex min-h-[84px] flex-col items-start justify-center gap-2 rounded-xl border p-4 text-left transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6] ${
                      selected
                        ? 'border-[#1d5cf6] bg-[#eff6ff] text-[#1d4ed8] shadow-[0_6px_16px_-10px_rgba(29,92,246,0.45)]'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <span className={selected ? 'text-[#1d5cf6]' : 'text-slate-600'}>
                      {CATEGORY_ICONS[category]}
                    </span>
                    <span className="text-[14px] font-medium leading-tight">{category}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 hidden items-center justify-between md:flex">
              <button
                type="button"
                onClick={handleBack}
                className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="h-11 rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — DETAILS (C2 / C2e) */}
        {step === 2 && (
          <div className="mx-auto mt-7 max-w-[600px]">
            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[26px]">
              Describe the problem
            </h1>
            <p className="mt-1.5 text-[14px] text-slate-600">
              Say what is wrong and how it affects the area.
            </p>

            <div className="mt-6">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="report-description" className="text-[14px] font-medium text-slate-900">
                  What is wrong?
                </label>
                <span className="text-[12px] text-slate-500">Required</span>
              </div>
              <textarea
                id="report-description"
                rows={5}
                value={draft.description}
                onChange={(e) => {
                  updateDraft({ description: e.target.value });
                  if (detailsError) setDetailsError(null);
                }}
                placeholder="Example: The tap in the restroom keeps dripping and water is pooling on the floor."
                aria-invalid={Boolean(detailsError)}
                className={`w-full rounded-lg border p-3.5 text-[14px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  detailsError
                    ? 'border-red-400 bg-red-50/30 focus:ring-red-200'
                    : 'border-slate-300 bg-white focus:border-[#1d5cf6] focus:ring-blue-100'
                }`}
              />
              {detailsError ? (
                <p role="alert" className="mt-1.5 text-[13px] font-medium text-red-700">
                  {detailsError}
                </p>
              ) : (
                <p className="mt-1.5 text-[12px] text-slate-500">
                  Include anything that helps staff find and fix it.
                </p>
              )}
            </div>

            <div className="mt-8 hidden items-center justify-between md:flex">
              <button
                type="button"
                onClick={handleBack}
                className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="h-11 rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — LOCATION & SIMILAR REPORTS (C3 / C3e / T3 / D3) */}
        {step === 3 && (
          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="mx-auto w-full max-w-[620px] lg:col-span-7 lg:max-w-none">
              <h1 className="text-[24px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[26px]">
                Where is it?
              </h1>
              <p className="mt-1.5 text-[14px] text-slate-600">
                Pick the building or area. You can add a room or floor.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="report-building" className="text-[14px] font-medium text-slate-900">
                      Building or area
                    </label>
                    <span className="text-[12px] text-slate-500">Required</span>
                  </div>
                  <div className="relative">
                    <select
                      id="report-building"
                      value={draft.building}
                      onChange={(e) => {
                        updateDraft({ building: e.target.value });
                        setLocationError(null);
                        setHideSimilar(false);
                      }}
                      aria-invalid={Boolean(locationError)}
                      className={`h-11 w-full appearance-none rounded-lg border bg-white pl-3.5 pr-9 text-[14px] text-slate-900 focus:outline-none focus:ring-2 ${
                        locationError
                          ? 'border-red-400 bg-red-50/30 focus:ring-red-200'
                          : 'border-slate-300 focus:border-[#1d5cf6] focus:ring-blue-100'
                      }`}
                    >
                      <option value="">Select a building or area</option>
                      {availableBuildings.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>
                  {locationError ? (
                    <p role="alert" className="mt-1.5 text-[13px] font-medium text-red-700">
                      {locationError}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[12px] text-slate-500">Choose the closest match.</p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="report-room" className="text-[14px] font-medium text-slate-900">
                      Room or extra detail
                    </label>
                    <span className="text-[12px] text-slate-500">Optional</span>
                  </div>
                  <input
                    id="report-room"
                    type="text"
                    value={draft.roomOrDetail}
                    onChange={(e) => updateDraft({ roomOrDetail: e.target.value })}
                    placeholder="Floor or room number"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1.5 text-[12px] text-slate-500">Helps staff find it faster.</p>
                </div>
              </div>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-[12px] text-slate-500">
                  or pick a building on the map
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <CampusMap
                  mode="picker"
                  buildings={availableBuildings}
                  selectedBuilding={draft.building}
                  onSelectBuilding={(buildingName) => {
                    updateDraft({ building: buildingName });
                    setLocationError(null);
                    setHideSimilar(false);
                  }}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLocationNotice('Prototype: location access is not connected.')
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <MapPin className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Use my current location</span>
                </button>
                {locationNotice && (
                  <span className="text-[12px] text-slate-500">{locationNotice}</span>
                )}
              </div>

              <div className="mt-8 hidden items-center justify-between md:flex">
                <button
                  type="button"
                  onClick={handleBack}
                  className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="h-11 rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc]"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Already reported nearby panel (C3 / D3) */}
            <aside className="mx-auto w-full max-w-[620px] lg:col-span-5 lg:max-w-none">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                <h2 className="text-[16px] font-semibold text-slate-900">
                  Already reported nearby?
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  If your problem is already listed, tap Me too instead of making a new report. Me
                  too adds your voice; it does not verify a report.
                </p>

                {!hideSimilar && similarMatches.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {similarMatches.map((match) => (
                      <NearbyReportCard
                        key={match.id}
                        report={match}
                        onToggleMeToo={(id) => void handleMeToo(id)}
                        showDetailLink={false}
                        compact
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setHideSimilar(true)}
                      className="pt-1 text-[13px] font-medium text-[#1d4ed8] hover:underline"
                    >
                      None of these match
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-5 text-center text-[13px] text-slate-500">
                    {!draft.building
                      ? 'Choose a building or area to check for matching reports.'
                      : hideSimilar
                        ? 'No problem — continue submitting your report.'
                        : 'No matching open reports found in this building.'}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* STEP 4 — PHOTOS (C4 / C4b / C4c) */}
        {step === 4 && (
          <div className="mx-auto mt-7 max-w-[600px]">
            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[26px]">
              Add photos
            </h1>
            <p className="mt-1.5 text-[14px] text-slate-600">
              Photos help staff understand the problem. They are optional.
            </p>

            {/* Hidden inputs for camera and library */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => void handlePhotoSelection(e)}
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(e) => void handlePhotoSelection(e)}
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
            />

            <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-[15px] font-semibold text-slate-900">Add photos</p>
              <p className="mt-1 text-[12px] text-slate-500">
                JPEG, PNG or WebP · Up to 5 photos · 10 MB each
              </p>

              <div className="mt-4 flex flex-col justify-center gap-2.5 sm:flex-row">
                <button
                  type="button"
                  disabled={isAtPhotoLimit}
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-[14px] font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Take photo</span>
                </button>
                <button
                  type="button"
                  disabled={isAtPhotoLimit}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-[14px] font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>Choose from library</span>
                </button>
              </div>

              {isAtPhotoLimit && (
                <p className="mt-3 text-[12px] font-medium text-slate-600">
                  Limit reached (5 of 5).
                </p>
              )}
            </div>

            {/* Rejected file notices (C4c) */}
            {rejectedPhotos.length > 0 && (
              <div className="mt-4 space-y-2.5" role="alert">
                {rejectedPhotos.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[13px]"
                  >
                    <div className="flex items-start gap-2.5">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                      <div>
                        <p className="font-medium text-red-900">{item.name}</p>
                        <p className="text-red-700">{item.reason}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setRejectedPhotos((prev) => prev.filter((r) => r.id !== item.id))
                      }
                      aria-label={`Dismiss error for ${item.name}`}
                      className="rounded p-0.5 text-red-600 hover:bg-red-100"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Uploaded photo thumbnails (C4b) */}
            {draft.photos.length > 0 && (
              <div className="mt-5">
                <p className="mb-2.5 text-[13px] font-medium text-slate-700">
                  Added photos ({draft.photos.length} of {PHOTO_RULES.maxCount})
                </p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  <AnimatePresence initial={false}>
                  {draft.photos.map((photo) => (
                    <motion.div
                      key={photo.id}
                      layout="position"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                      className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                    >
                      {photo.dataUrl && (
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        aria-label={`Remove ${photo.name}`}
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/75 text-white transition-transform hover:scale-105 hover:bg-slate-900"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </motion.div>
                  ))}
                  </AnimatePresence>
                  {!isAtPhotoLimit && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white text-[12px] font-medium text-slate-600 hover:border-[#bfdbfe] hover:text-[#1d4ed8]"
                    >
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="mt-8 hidden items-center justify-between md:flex">
              <button
                type="button"
                onClick={handleBack}
                className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="h-11 rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc]"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 5 — REVIEW & SUBMIT (C5 / C5b / C5c / D4) */}
        {step === 5 && (
          <div className="mx-auto mt-7 max-w-[600px]">
            {submitError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-800"
              >
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[26px]">
              Review your report
            </h1>
            <p className="mt-1.5 text-[14px] text-slate-600">
              Check the details, then submit. You can change any answer first.
            </p>

            <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Category</p>
                  <p className="mt-0.5 text-[14px] font-medium text-slate-900">{draft.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[13px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Change
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-slate-500">Description</p>
                  <p className="mt-0.5 text-[14px] leading-relaxed text-slate-900">
                    {draft.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="shrink-0 text-[13px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Change
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Location</p>
                  <p className="mt-0.5 text-[14px] font-medium text-slate-900">
                    {formatLocationLine(draft.building, draft.roomOrDetail)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-[13px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Change
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                <div>
                  <p className="text-[12px] font-medium text-slate-500">Photos</p>
                  {draft.photos.length === 0 ? (
                    <p className="mt-0.5 text-[14px] text-slate-600">No photos added</p>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {draft.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="h-10 w-10 overflow-hidden rounded-md border border-slate-200 bg-slate-100"
                        >
                          {photo.dataUrl && (
                            <img
                              src={photo.dataUrl}
                              alt={photo.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      ))}
                      <span className="ml-1 text-[13px] text-slate-600">
                        {draft.photos.length} {draft.photos.length === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-[13px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Change
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-[13px] leading-relaxed text-[#1e3a8a]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
              <div>
                <p className="font-semibold">What happens next</p>
                <p className="mt-0.5 text-[#1e40af]">
                  Your report starts as Submitted. Staff will review it, assign it, and update the
                  status as work progresses. You can follow it in My reports.
                </p>
              </div>
            </div>

            <div className="mt-8 hidden items-center justify-between md:flex">
              <button
                type="button"
                disabled={submitting}
                onClick={handleBack}
                className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white hover:bg-[#1749cc] disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{submitting ? 'Submitting…' : 'Submit report'}</span>
              </button>
            </div>
          </div>
        )}
        </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile sticky bottom action bar (large 48px touch targets per PAT-003) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-4 py-3 md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={handleBack}
            className="h-12 flex-1 rounded-lg border border-slate-300 bg-white text-[15px] font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            Back
          </button>
          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="h-12 flex-[2] rounded-lg bg-[#1d5cf6] text-[15px] font-medium text-white hover:bg-[#1749cc]"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="inline-flex h-12 flex-[2] items-center justify-center gap-2 rounded-lg bg-[#1d5cf6] text-[15px] font-medium text-white hover:bg-[#1749cc] disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? 'Submitting…' : 'Submit report'}</span>
            </button>
          )}
        </div>
      </div>
    </AppShell>
  );
}

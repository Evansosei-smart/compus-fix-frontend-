import { useEffect, useState, type FormEvent } from 'react';
import { Building2, CheckCircle2, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { PWAInstallButton } from '../../components/common/PWAInstallButton';
import { AdminShell } from '../../components/layout/AdminShell';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { resetAllReviewData } from '../../services/reviewSync';

/**
 * Admin Settings screen with workspace details, campus buildings manager,
 * app install action, and sample data reset control.
 */
export function AdminSettingsPage() {
  const { settings, updateSettings, buildings, addBuilding, removeBuilding } = useAdmin();
  const { showToast } = useToast();

  const [workspaceName, setWorkspaceName] = useState(settings.workspaceName);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [newBuilding, setNewBuilding] = useState('');
  const [buildingError, setBuildingError] = useState<string | null>(null);
  const [buildingToRemove, setBuildingToRemove] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    setWorkspaceName(settings.workspaceName);
  }, [settings.workspaceName]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 3000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = workspaceName.trim();
    if (!trimmed) {
      setError('Enter a workspace name.');
      setSaved(false);
      return;
    }
    setError(null);
    updateSettings({ workspaceName: trimmed });
    setSaved(true);
    showToast('Workspace settings saved.');
  };

  const handleAddBuilding = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newBuilding.trim();
    if (!trimmed) {
      setBuildingError('Enter a building or campus area name.');
      return;
    }
    if (buildings.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
      setBuildingError('That building is already listed.');
      return;
    }
    addBuilding(trimmed);
    setNewBuilding('');
    setBuildingError(null);
    showToast(`Added "${trimmed}" to campus buildings.`);
  };

  const handleConfirmRemoveBuilding = () => {
    if (!buildingToRemove) return;
    removeBuilding(buildingToRemove);
    showToast(`Removed "${buildingToRemove}".`, 'info');
    setBuildingToRemove(null);
  };

  const handleConfirmResetData = () => {
    setResetConfirmOpen(false);
    resetAllReviewData();
    showToast('Sample review data reset.', 'info');
    window.setTimeout(() => {
      window.location.assign('/signin');
    }, 250);
  };

  return (
    <AdminShell title="Settings">
      <div className="mx-auto w-full max-w-[760px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900">Settings</h1>
          <p className="mt-1 text-[15px] text-slate-600">
            Manage the CampusFix workspace, campus buildings, and local review data.
          </p>
        </div>

        {/* Workspace details card */}
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
          noValidate
        >
          <h2 className="text-[18px] font-semibold text-slate-900">Workspace details</h2>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="settings-workspace-name"
                className="text-[14px] font-medium text-slate-900"
              >
                Workspace name
              </label>
              <span className="text-[12px] text-slate-500">Required</span>
            </div>
            <input
              id="settings-workspace-name"
              type="text"
              value={workspaceName}
              onChange={(e) => {
                setWorkspaceName(e.target.value);
                if (error) setError(null);
                if (saved) setSaved(false);
              }}
              aria-invalid={Boolean(error)}
              className={`h-11 w-full rounded-lg border px-3.5 text-[14px] text-slate-900 focus:outline-none focus:ring-2 sm:max-w-[420px] ${
                error
                  ? 'border-red-400 bg-red-50/30 focus:ring-red-200'
                  : 'border-slate-300 bg-white focus:border-[#1d5cf6] focus:ring-blue-100'
              }`}
            />
            {error ? (
              <p className="mt-1.5 text-[12px] text-red-700">{error}</p>
            ) : (
              <p className="mt-1.5 text-[12px] text-slate-500">
                Shown in the CampusFix workspace.
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] sm:w-auto"
            >
              Save changes
            </button>
            {saved && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Changes saved.</span>
              </span>
            )}
          </div>
        </form>

        {/* Campus buildings manager */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#1d5cf6]" aria-hidden="true" />
            <h2 className="text-[18px] font-semibold text-slate-900">Campus buildings</h2>
          </div>
          <p className="mt-1 text-[14px] text-slate-600">
            Buildings listed here appear in student report forms and the interactive campus map.
          </p>

          <form onSubmit={handleAddBuilding} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newBuilding}
              onChange={(e) => {
                setNewBuilding(e.target.value);
                if (buildingError) setBuildingError(null);
              }}
              placeholder="e.g. Science Annex"
              aria-label="New campus building name"
              className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add building</span>
            </button>
          </form>
          {buildingError && (
            <p role="alert" className="mt-1.5 text-[12px] text-red-700">
              {buildingError}
            </p>
          )}

          <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {buildings.map((name) => (
              <li
                key={name}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]"
              >
                <span className="font-medium text-slate-800">{name}</span>
                <button
                  type="button"
                  onClick={() => setBuildingToRemove(name)}
                  disabled={buildings.length <= 1}
                  aria-label={`Remove ${name}`}
                  className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Report visibility rules card */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-[18px] font-semibold text-slate-900">Report visibility</h2>

          <div className="mt-4 divide-y divide-slate-100">
            <div className="py-3.5 first:pt-0">
              <h3 className="text-[14px] font-semibold text-slate-900">Nearby reports</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
                Nearby shows the category, location and status. Reporter names and photos are
                not shown.
              </p>
            </div>
            <div className="py-3.5 last:pb-0">
              <h3 className="text-[14px] font-semibold text-slate-900">Internal notes</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
                Assignment notes are visible to maintenance staff only. Public status updates
                are visible to the person who reported the issue.
              </p>
            </div>
          </div>
        </section>

        {/* App & Local Review Data card */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-[18px] font-semibold text-slate-900">App &amp; review data</h2>
          <p className="mt-1 text-[14px] text-slate-600">
            Install CampusFix on this device or restore the default sample dataset stored in your
            browser.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-[13px] font-medium text-red-700 hover:bg-red-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset sample data</span>
            </button>
          </div>
        </section>
      </div>

      {/* Remove building confirmation */}
      {buildingToRemove && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Remove campus building"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setBuildingToRemove(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-[18px] font-bold text-slate-900">Remove {buildingToRemove}?</h2>
            <p className="mt-2 text-[14px] text-slate-600">
              Existing reports keep their saved location, but students will no longer see this
              building in new report forms.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBuildingToRemove(null)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRemoveBuilding}
                className="h-9 rounded-lg bg-red-600 px-4 text-[13px] font-medium text-white hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset sample data confirmation */}
      {resetConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reset sample data confirmation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setResetConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-[18px] font-bold text-slate-900">Reset all sample data?</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
              This clears all local review reports, drafts, custom buildings, staff edits, and
              notifications in this browser, and returns you to the sign-in screen.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResetData}
                className="h-9 rounded-lg bg-red-600 px-4 text-[13px] font-medium text-white hover:bg-red-700"
              >
                Reset data
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

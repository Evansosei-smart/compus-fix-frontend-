import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PWAInstallButton } from '../../components/common/PWAInstallButton';
import { AppShell } from '../../components/layout/AppShell';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

/**
 * Student Profile screen with editable display name, Change password link,
 * report privacy note, and PWA install button.
 */
export function ProfilePage() {
  const { user, signOut, updateProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(user?.fullName ?? '');
  }, [user?.fullName]);

  const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const trimmed = fullName.trim();
    if (trimmed.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile(trimmed);
      showToast('Display name updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update display name.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1160px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <Link
          to="/reports"
          className="inline-block text-[14px] font-medium text-[#1b3a6b] hover:underline"
        >
          Back to My reports
        </Link>

        <h1 className="mt-7 text-[28px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[32px]">
          Profile
        </h1>
        <p className="mt-1.5 text-[15px] text-slate-600">
          Manage the account you use for CampusFix.
        </p>

        <section
          aria-labelledby="account-details-heading"
          className="mt-6 w-full max-w-[540px] rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-7"
        >
          <h2
            id="account-details-heading"
            className="text-[19px] font-semibold tracking-[-0.01em] text-slate-900"
          >
            Account details
          </h2>

          <form onSubmit={(e) => void handleSaveName(e)} className="mt-5 space-y-5" noValidate>
            <div>
              <label
                htmlFor="profile-full-name"
                className="block text-[13px] font-medium text-slate-600"
              >
                Full name
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="profile-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={Boolean(error)}
                  className={`h-10 flex-1 rounded-lg border px-3 text-[15px] text-slate-900 focus:outline-none focus:ring-2 ${
                    error
                      ? 'border-red-400 bg-red-50/30 focus:ring-red-200'
                      : 'border-slate-300 bg-white focus:border-[#1d5cf6] focus:ring-blue-100'
                  }`}
                />
                <button
                  type="submit"
                  disabled={saving || fullName.trim() === (user?.fullName ?? '')}
                  className="h-10 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  {saving ? 'Saving…' : 'Save name'}
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-1.5 text-[12px] text-red-700">
                  {error}
                </p>
              )}
            </div>

            <div>
              <p className="text-[13px] font-medium text-slate-600">Email address</p>
              <p className="mt-1 text-[16px] text-slate-900">{user?.email ?? ''}</p>
            </div>
          </form>

          <div className="mt-6 rounded-lg bg-[#f1f5f9] p-4">
            <h3 className="text-[13px] font-semibold text-slate-900">Report privacy</h3>
            <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
              Your name and email are not shown on Nearby reports. Staff may contact you about a
              report you submitted.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/change-password"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <KeyRound className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>Change password</span>
            </Link>
            <PWAInstallButton />
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex h-11 w-full items-center justify-center rounded-lg border border-slate-400 bg-white px-5 text-[14px] font-medium text-[#1b3a6b] transition-colors hover:bg-slate-50 md:inline-flex md:w-auto"
            >
              Sign out
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

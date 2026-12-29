import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShieldAlert, XCircle } from 'lucide-react';
import { AuthSplitLayout } from '../../components/layout/AuthSplitLayout';
import {
  AUTH_ERROR_ALERT_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
  authInputClass,
} from '../../components/common/authFormStyles';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomePath } from '../../utils/campusfix';

export function ChangePasswordPage() {
  const { user, changePassword, signOut } = useAuth();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newError, setNewError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    let valid = true;

    if (newPassword.trim().length < 8) {
      setNewError('Password must be at least 8 characters long.');
      valid = false;
    } else {
      setNewError(null);
    }

    if (confirmPassword !== newPassword) {
      setConfirmError('Passwords do not match.');
      valid = false;
    } else {
      setConfirmError(null);
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      const updatedUser = await changePassword(newPassword);
      navigate(getRoleHomePath(updatedUser.role), { replace: true });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to update your password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      badge={user?.mustChangePassword ? 'First-login security step' : 'Account security'}
      title="Set a new password"
      subtitle={
        user?.mustChangePassword
          ? 'Your account was created with a temporary password. Choose a personal password before opening your dashboard.'
          : 'Choose a strong password for your CampusFix account.'
      }
      panelEyebrow="Account Security"
      panelTitle="Protect your workspace."
      panelDescription="Personal passwords replace administrator-issued temporary passwords on first sign-in."
      panelHighlights={[
        'Minimum 8 characters required',
        'Must differ from your temporary password',
        'Redirects straight to your role dashboard once saved',
      ]}
    >
      {user?.mustChangePassword && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[13px] text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Signed in as <strong>{user.email}</strong>. Updating your password is required to
            continue.
          </span>
        </div>
      )}

      {formError && (
        <div role="alert" className={AUTH_ERROR_ALERT_CLASS}>
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="change-new-password" className="mb-1.5 block text-[14px] font-medium text-slate-900">
            New password
          </label>
          <div className="relative">
            <input
              id="change-new-password"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (newError) setNewError(null);
              }}
              placeholder="At least 8 characters"
              aria-invalid={Boolean(newError)}
              disabled={submitting}
              className={authInputClass(Boolean(newError), true)}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-700"
            >
              {showNew ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {newError && <p className="mt-1.5 text-[12px] text-red-700">{newError}</p>}
        </div>

        <div>
          <label htmlFor="change-confirm-password" className="mb-1.5 block text-[14px] font-medium text-slate-900">
            Confirm new password
          </label>
          <div className="relative">
            <input
              id="change-confirm-password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (confirmError) setConfirmError(null);
              }}
              placeholder="Re-enter your new password"
              aria-invalid={Boolean(confirmError)}
              disabled={submitting}
              className={authInputClass(Boolean(confirmError), true)}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-700"
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {confirmError && <p className="mt-1.5 text-[12px] text-red-700">{confirmError}</p>}
        </div>

        <button type="submit" disabled={submitting} className={AUTH_PRIMARY_BUTTON_CLASS}>
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving password…</span>
            </span>
          ) : (
            'Save password and continue'
          )}
        </button>
      </form>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => {
            signOut();
            navigate('/signin', { replace: true });
          }}
          className="text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:underline"
        >
          Sign out instead
        </button>
      </div>
    </AuthSplitLayout>
  );
}

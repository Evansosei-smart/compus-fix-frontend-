import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { AnimatedInlineMessage } from '../../components/motion/MotionPrimitives';
import { AuthSplitLayout } from '../../components/layout/AuthSplitLayout';
import {
  AUTH_ERROR_ALERT_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
  authInputClass,
} from '../../components/common/authFormStyles';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/campusfix';

export function ForgotPasswordPage() {
  const { requestPasswordReset, isLiveBackend } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setConfirmation(null);

    if (!isValidEmail(email)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError(null);
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setConfirmation(res.message);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit a password reset request right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Reset your password"
      subtitle="Enter the email linked to your CampusFix account to request password reset instructions."
      panelEyebrow="Account Recovery"
      panelTitle="Back on campus in minutes."
      panelDescription="Password recovery is available for students, maintenance staff, and campus administrators."
      panelHighlights={[
        'No role selection required',
        'Safe confirmation without exposing accounts',
        'Admin-created staff use temporary passwords on first login',
      ]}
    >
      <AnimatePresence initial={false}>
        {formError && (
          <AnimatedInlineMessage role="alert" className={AUTH_ERROR_ALERT_CLASS}>
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{formError}</span>
          </AnimatedInlineMessage>
        )}

        {confirmation && (
          <AnimatedInlineMessage
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-[13px] leading-relaxed text-emerald-900"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">Reset request noted</p>
              <p className="mt-0.5">{confirmation}</p>
            </div>
          </AnimatedInlineMessage>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="forgot-email" className="text-[14px] font-medium text-slate-900">
              Email address
            </label>
            <span className="text-[12px] text-slate-500">Required</span>
          </div>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            placeholder="Enter your email"
            aria-invalid={Boolean(emailError)}
            disabled={submitting}
            className={authInputClass(Boolean(emailError))}
          />
          {emailError ? (
            <p className="mt-1.5 text-[12px] text-red-700">{emailError}</p>
          ) : (
            <p className="mt-1.5 text-[12px] text-slate-500">
              {isLiveBackend
                ? 'We will send reset instructions if the account exists.'
                : 'Local review mode: no email is sent until POST /api/auth/forgot-password is connected.'}
            </p>
          )}
        </div>

        <button type="submit" disabled={submitting} className={AUTH_PRIMARY_BUTTON_CLASS}>
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sending request…</span>
            </span>
          ) : (
            'Send reset instructions'
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-[14px] text-slate-600">
        Remembered your password?{' '}
        <Link to="/signin" className="font-medium text-[#1d4ed8] hover:underline">
          Back to sign in
        </Link>
      </div>
    </AuthSplitLayout>
  );
}

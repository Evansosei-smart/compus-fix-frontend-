import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, Loader2, XCircle } from 'lucide-react';
import { AnimatedInlineMessage } from '../../components/motion/MotionPrimitives';
import { AuthSplitLayout } from '../../components/layout/AuthSplitLayout';
import { GoogleSignInButton } from '../../components/common/GoogleSignInButton';
import {
  AUTH_ERROR_ALERT_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
  authInputClass,
} from '../../components/common/authFormStyles';
import { useAuth } from '../../context/AuthContext';
import { SAMPLE_ADMIN, SAMPLE_STAFF, SAMPLE_STUDENT } from '../../services/reviewStore';
import { getRoleHomePath, isValidEmail, resolvePostSignInPath } from '../../utils/campusfix';

const REVIEW_TEST_ACCOUNTS = [
  { label: 'Student', email: SAMPLE_STUDENT.email, password: 'password123' },
  { label: 'Staff', email: SAMPLE_STAFF.email, password: 'staffpass123' },
  { label: 'Admin', email: SAMPLE_ADMIN.email, password: 'adminpass123' },
];

/**
 * Universal CampusFix Sign-in Page for all users (Students, Maintenance Staff,
 * and Administrators). Role is never selected or inferred from email patterns;
 * after authentication succeeds, the user is redirected strictly using the
 * authenticated account's returned role.
 */
export function SignInPage() {
  const { user, loading, signIn, isLiveBackend } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // If a user is already authenticated, send them straight to their role dashboard.
  useEffect(() => {
    if (!loading && user) {
      if (user.mustChangePassword) {
        navigate('/change-password', { replace: true });
        return;
      }
      navigate(resolvePostSignInPath(user.role, rawNext), { replace: true });
    }
  }, [loading, navigate, rawNext, user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    let valid = true;

    if (!isValidEmail(email)) {
      setEmailError('Enter a valid email address.');
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!password.trim()) {
      setPasswordError('Enter your password.');
      valid = false;
    } else {
      setPasswordError(null);
    }

    if (!valid) return;

    setSubmitting(true);
    try {
      const authenticatedUser = await signIn(email.trim(), password);
      if (authenticatedUser.mustChangePassword) {
        navigate('/change-password', { replace: true });
        return;
      }
      const destination = resolvePostSignInPath(authenticatedUser.role, rawNext);
      navigate(destination || getRoleHomePath(authenticatedUser.role), { replace: true });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'We could not sign you in. Check your email and password and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Sign in to CampusFix"
      subtitle="Enter your email and password. You will be taken straight to your dashboard."
      panelEyebrow="CampusFix"
      panelTitle="Report it. Track it. Fix it."
      panelDescription="One secure sign-in for students, maintenance staff, and campus administrators."
      panelHighlights={[
        'Students report issues and track updates',
        'Staff manage assigned work orders',
        'Administrators coordinate campus response',
      ]}
    >
      <AnimatePresence initial={false}>
        {formError && (
          <AnimatedInlineMessage role="alert" className={AUTH_ERROR_ALERT_CLASS}>
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{formError}</span>
          </AnimatedInlineMessage>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="signin-email" className="text-[14px] font-medium text-slate-900">
              Email address
            </label>
            <span className="text-[12px] text-slate-500">Required</span>
          </div>
          <input
            id="signin-email"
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
            <motion.p
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-1.5 text-[12px] text-red-700"
            >
              {emailError}
            </motion.p>
          ) : (
            <p className="mt-1.5 text-[12px] text-slate-500">
              Use the email address linked to your CampusFix account.
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="signin-password" className="text-[14px] font-medium text-slate-900">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-[12px] font-medium text-[#1d4ed8] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(passwordError)}
              disabled={submitting}
              className={authInputClass(Boolean(passwordError), true)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {passwordError ? (
            <motion.p
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-1.5 text-[12px] text-red-700"
            >
              {passwordError}
            </motion.p>
          ) : (
            <p className="mt-1.5 text-[12px] text-slate-500">Enter your account password.</p>
          )}
        </div>

        <button type="submit" disabled={submitting} className={AUTH_PRIMARY_BUTTON_CLASS}>
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in…</span>
            </span>
          ) : (
            'Sign in'
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton onError={(msg) => setFormError(msg)} />

      <div className="mt-5 space-y-2 text-center">
        <p className="text-[14px] text-slate-600">
          New student?{' '}
          <Link
            to={`/register${rawNext ? `?next=${encodeURIComponent(rawNext)}` : ''}`}
            className="font-medium text-[#1d4ed8] hover:underline"
          >
            Create an account
          </Link>
        </p>
        <p className="text-[12px] text-slate-500">
          Staff and administrator accounts are created by your administrator.
        </p>
      </div>

      {!isLiveBackend && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[12px] text-slate-600">
          <p className="font-semibold text-slate-700">Local review test accounts</p>
          <p className="mt-0.5 text-slate-500">
            Select a sample account to prefill the form and verify automatic redirection.
          </p>
          <div className="mt-2.5 space-y-1.5">
            {REVIEW_TEST_ACCOUNTS.map((account) => (
              <div
                key={account.email}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-1.5"
              >
                <span className="min-w-0 truncate">
                  <strong className="text-slate-800">{account.label}:</strong>{' '}
                  <span className="text-slate-600">{account.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                    setEmailError(null);
                    setPasswordError(null);
                    setFormError(null);
                  }}
                  className="shrink-0 font-medium text-[#1d4ed8] hover:underline"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </AuthSplitLayout>
  );
}

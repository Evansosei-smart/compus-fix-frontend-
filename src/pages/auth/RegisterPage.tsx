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
import { isValidEmail, resolvePostSignInPath } from '../../utils/campusfix';

/**
 * Student-only public registration screen. Maintenance staff and administrator
 * accounts cannot self-register and are provisioned by administrators.
 */
export function RegisterPage() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get('next');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate(resolvePostSignInPath(user.role, rawNext), { replace: true });
    }
  }, [loading, navigate, rawNext, user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const nextErrors: { fullName?: string; email?: string; password?: string } = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Enter your full name.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Choose a password with at least 8 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const createdUser = await register(fullName.trim(), email.trim(), password);
      navigate(resolvePostSignInPath(createdUser.role, rawNext), { replace: true });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not create your account. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      badge="Student Registration"
      title="Create your account"
      subtitle="Report campus maintenance problems and follow every status update."
      panelEyebrow="CampusFix / Students"
      panelTitle="One place for every report."
      panelDescription="Create a student account to submit maintenance issues, upload helpful photos, and track progress from start to finish."
      panelHighlights={[
        'Takes less than a minute to set up',
        'Track Submitted to Resolved clearly',
        'Support existing nearby issues with Me too',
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
            <label htmlFor="register-name" className="text-[14px] font-medium text-slate-900">
              Full name
            </label>
            <span className="text-[12px] text-slate-500">Required</span>
          </div>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            placeholder="Enter your full name"
            aria-invalid={Boolean(errors.fullName)}
            disabled={submitting}
            className={authInputClass(Boolean(errors.fullName))}
          />
          {errors.fullName && (
            <motion.p
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-1.5 text-[12px] text-red-700"
            >
              {errors.fullName}
            </motion.p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="register-email" className="text-[14px] font-medium text-slate-900">
              Email address
            </label>
            <span className="text-[12px] text-slate-500">Required</span>
          </div>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="Enter your email"
            aria-invalid={Boolean(errors.email)}
            disabled={submitting}
            className={authInputClass(Boolean(errors.email))}
          />
          {errors.email ? (
            <motion.p
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-1.5 text-[12px] text-red-700"
            >
              {errors.email}
            </motion.p>
          ) : (
            <p className="mt-1.5 text-[12px] text-slate-500">We will use this to sign you in.</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="register-password" className="text-[14px] font-medium text-slate-900">
              Password
            </label>
            <span className="text-[12px] text-slate-500">Required</span>
          </div>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Choose a password"
              aria-invalid={Boolean(errors.password)}
              disabled={submitting}
              className={authInputClass(Boolean(errors.password), true)}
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
          {errors.password ? (
            <motion.p
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="mt-1.5 text-[12px] text-red-700"
            >
              {errors.password}
            </motion.p>
          ) : (
            <p className="mt-1.5 text-[12px] text-slate-500">Minimum 8 characters.</p>
          )}
        </div>

        <button type="submit" disabled={submitting} className={AUTH_PRIMARY_BUTTON_CLASS}>
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating account…</span>
            </span>
          ) : (
            'Create account'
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
          Already have an account?{' '}
          <Link
            to={`/signin${rawNext ? `?next=${encodeURIComponent(rawNext)}` : ''}`}
            className="font-medium text-[#1d4ed8] hover:underline"
          >
            Sign in
          </Link>
        </p>
        <p className="text-[12px] text-slate-500">
          Staff and administrator accounts are created by your administrator.
        </p>
      </div>
    </AuthSplitLayout>
  );
}

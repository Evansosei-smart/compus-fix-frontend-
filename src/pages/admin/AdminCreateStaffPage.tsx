import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Eye, EyeOff, XCircle } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { useAdmin } from '../../context/AdminContext';
import {
  AUTH_ERROR_ALERT_CLASS,
  AUTH_SECONDARY_BUTTON_CLASS,
  authInputClass,
} from '../../components/common/authFormStyles';
import { STAFF_TEAMS, type CreateStaffValidationErrors } from '../../types/admin';
import { validateCreateStaffInput } from '../../utils/admin';

/**
 * Create Staff Account screen matching Figma PDF 3:
 * Page 7 (Desktop), Page 15 (Tablet), Page 23 (Mobile).
 */
export function AdminCreateStaffPage() {
  const { staff, createStaffMember } = useAdmin();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [team, setTeam] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<CreateStaffValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validateCreateStaffInput(
      { fullName, email, team, temporaryPassword },
      staff
    );
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      createStaffMember({ fullName, email, team, temporaryPassword });
      navigate('/admin/staff', { replace: true });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not create the staff account.'
      );
    }
  };

  return (
    <AdminShell title="Staff">
      <div className="mx-auto w-full max-w-[680px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <Link
          to="/admin/staff"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#113569] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to staff</span>
        </Link>

        <h1 className="mt-4 text-[28px] font-bold tracking-[-0.02em] text-slate-900">
          Create staff account
        </h1>
        <p className="mt-1 text-[15px] text-slate-600">
          Give a maintenance staff member access to Assigned and History.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
          noValidate
        >
          {formError && (
            <div role="alert" className={`${AUTH_ERROR_ALERT_CLASS} mb-5 mt-0`}>
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="create-staff-name"
                  className="text-[14px] font-medium text-slate-900"
                >
                  Full name
                </label>
                <span className="text-[12px] text-slate-500">Required</span>
              </div>
              <input
                id="create-staff-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
                placeholder="Enter full name"
                aria-invalid={Boolean(errors.fullName)}
                className={authInputClass(Boolean(errors.fullName))}
              />
              {errors.fullName ? (
                <p className="mt-1.5 text-[12px] text-red-700">{errors.fullName}</p>
              ) : (
                <p className="mt-1.5 text-[12px] text-slate-500">
                  Use the name shown in the staff directory.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="create-staff-email"
                  className="text-[14px] font-medium text-slate-900"
                >
                  Work email
                </label>
                <span className="text-[12px] text-slate-500">Required</span>
              </div>
              <input
                id="create-staff-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="Enter work email"
                aria-invalid={Boolean(errors.email)}
                className={authInputClass(Boolean(errors.email))}
              />
              {errors.email ? (
                <p className="mt-1.5 text-[12px] text-red-700">{errors.email}</p>
              ) : (
                <p className="mt-1.5 text-[12px] text-slate-500">
                  This is the email they will use to sign in.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="create-staff-team"
                  className="text-[14px] font-medium text-slate-900"
                >
                  Team
                </label>
                <span className="text-[12px] text-slate-500">Required</span>
              </div>
              <div className="relative">
                <select
                  id="create-staff-team"
                  value={team}
                  onChange={(e) => {
                    setTeam(e.target.value);
                    if (errors.team) setErrors((prev) => ({ ...prev, team: undefined }));
                  }}
                  aria-invalid={Boolean(errors.team)}
                  className={`h-11 w-full appearance-none rounded-lg border bg-white pl-3.5 pr-9 text-[14px] text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.team
                      ? 'border-red-400 bg-red-50/30 focus:ring-red-200'
                      : 'border-slate-300 focus:border-[#1d5cf6] focus:ring-blue-100'
                  }`}
                >
                  <option value="">Choose a team</option>
                  {STAFF_TEAMS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
              </div>
              {errors.team ? (
                <p className="mt-1.5 text-[12px] text-red-700">{errors.team}</p>
              ) : (
                <p className="mt-1.5 text-[12px] text-slate-500">
                  Used to identify staff in the assignment panel.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="create-staff-password"
                  className="text-[14px] font-medium text-slate-900"
                >
                  Temporary password
                </label>
                <span className="text-[12px] text-slate-500">Required</span>
              </div>
              <div className="relative">
                <input
                  id="create-staff-password"
                  type={showPassword ? 'text' : 'password'}
                  value={temporaryPassword}
                  onChange={(e) => {
                    setTemporaryPassword(e.target.value);
                    if (errors.temporaryPassword) {
                      setErrors((prev) => ({ ...prev, temporaryPassword: undefined }));
                    }
                  }}
                  placeholder="Enter a temporary password"
                  aria-invalid={Boolean(errors.temporaryPassword)}
                  className={authInputClass(Boolean(errors.temporaryPassword), true)}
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
              {errors.temporaryPassword ? (
                <p className="mt-1.5 text-[12px] text-red-700">{errors.temporaryPassword}</p>
              ) : (
                <p className="mt-1.5 text-[12px] text-slate-500">
                  Share this securely with the staff member.
                </p>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row-reverse sm:justify-start">
            <button
              type="submit"
              className="flex h-11 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc]"
            >
              Create account
            </button>
            <Link to="/admin/staff" className={AUTH_SECONDARY_BUTTON_CLASS}>
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}

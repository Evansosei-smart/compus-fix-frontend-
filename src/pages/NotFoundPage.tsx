import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CampusLogoBadge } from '../components/common/CampusLogoBadge';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../utils/campusfix';

export function NotFoundPage() {
  const { user } = useAuth();
  const homePath = user ? getRoleHomePath(user.role) : '/';
  const homeLabel = user
    ? user.role === 'admin'
      ? 'Go to Admin Reports'
      : user.role === 'staff'
        ? 'Go to Assigned Jobs'
        : 'Go to My Reports'
    : 'Back to Home';

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to={homePath} aria-label="CampusFix home">
            <CampusLogoBadge />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eff6ff] text-[#1d5cf6]">
            <Compass className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#1d4ed8]">
            Error 404
          </p>
          <h1 className="mt-2 text-[26px] font-bold tracking-[-0.02em] text-slate-900">
            Page not found
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
            The link you opened does not exist or may have moved. Use the button below to get back
            to CampusFix.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={homePath}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white hover:bg-[#1749cc]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{homeLabel}</span>
            </Link>
            <Link
              to="/nearby"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[14px] font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse Nearby
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

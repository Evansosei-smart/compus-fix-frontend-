import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useReports } from '../../context/ReportsContext';

/**
 * Signed-out "Me too" prompt modal matching Figma screen F3.
 */
export function SignInToVoteModal() {
  const { signInPromptOpen, closeSignInPrompt, signInPromptReturnTo } = useReports();

  useEffect(() => {
    if (!signInPromptOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeSignInPrompt();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [signInPromptOpen, closeSignInPrompt]);

  if (!signInPromptOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sign-in-me-too-title"
      onClick={closeSignInPrompt}
    >
      <div
        className="w-full max-w-[400px] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="sign-in-me-too-title" className="text-[18px] font-semibold text-slate-900">
          Sign in to say Me too
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
          Me too adds one vote to an existing report. It adds your voice and does not verify the report.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to={`/signin?next=${encodeURIComponent(signInPromptReturnTo)}`}
            onClick={closeSignInPrompt}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc]"
          >
            Sign in
          </Link>
          <button
            type="button"
            onClick={closeSignInPrompt}
            className="flex h-11 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-[14px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

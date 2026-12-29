import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CampusLogoBadge } from '../common/CampusLogoBadge';
import { AUTH_ROLE_BADGE_CLASS } from '../common/authFormStyles';
import { EASE_OUT_EXPO } from '../motion/MotionPrimitives';
import campusAerial from '../../assets/images/campus-aerial.jpg';

interface AuthSplitLayoutProps {
  badge?: string;
  title: string;
  subtitle: string;
  panelEyebrow: string;
  panelTitle: string;
  panelDescription: string;
  panelHighlights?: string[];
  panelImageAlt?: string;
  children: ReactNode;
}

/**
 * Shared responsive split-card authentication shell matching the CampusFix
 * landing page design system. Contains no role-switching tabs so sign-in
 * remains one universal entry point for every CampusFix user.
 */
export function AuthSplitLayout({
  badge,
  title,
  subtitle,
  panelEyebrow,
  panelTitle,
  panelDescription,
  panelHighlights,
  panelImageAlt = 'University of Ghana campus aerial view',
  children,
}: AuthSplitLayoutProps) {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fb] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" aria-label="CampusFix home" className="shrink-0">
              <CampusLogoBadge />
            </Link>
            <Link
              to="/"
              className="hidden items-center gap-1.5 text-[14px] font-medium text-slate-600 transition-colors hover:text-[#113569] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>

          <Link
            to="/nearby"
            className="rounded-lg px-3 py-1.5 text-[14px] font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#113569]"
          >
            Nearby reports
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
          className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_36px_-20px_rgba(15,23,42,0.16)] md:grid md:max-w-[960px] md:grid-cols-12"
        >
          {/* Left Navy Brand + Aerial Campus Photo Panel */}
          <div className="hidden flex-col justify-between bg-[#0f356a] md:col-span-5 md:flex">
            <div className="flex flex-1 flex-col justify-center px-8 py-10 text-white lg:px-9">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-blue-200">
                {panelEyebrow}
              </p>
              <h2 className="mt-4 text-[30px] font-bold leading-[1.14] tracking-[-0.02em] lg:text-[36px]">
                {panelTitle}
              </h2>
              <p className="mt-3.5 text-[14px] leading-relaxed text-blue-100/90 lg:text-[15px]">
                {panelDescription}
              </p>

              {panelHighlights && panelHighlights.length > 0 && (
                <ul className="mt-6 space-y-2.5 text-[13px] text-blue-50/95">
                  {panelHighlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c2340]">
              <img
                src={campusAerial}
                alt={panelImageAlt}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Right Form Panel with smooth route-keyed transition */}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="p-6 sm:p-8 md:col-span-7 md:p-10"
          >
            {badge && <span className={AUTH_ROLE_BADGE_CLASS}>{badge}</span>}

            <h1
              className={`${
                badge ? 'mt-3.5' : ''
              } text-[26px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[28px]`}
            >
              {title}
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600 sm:text-[15px]">
              {subtitle}
            </p>

            {children}
          </motion.div>
        </motion.div>

        <footer className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] text-slate-500">
          <span>CampusFix · Report it. Track it. Fix it.</span>
          <Link to="/" className="font-medium text-slate-600 hover:text-[#113569] hover:underline sm:hidden">
            Back to home
          </Link>
        </footer>
      </main>
    </div>
  );
}

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { CampusLogoBadge } from '../../components/common/CampusLogoBadge';
import { PageTransition } from '../../components/motion/MotionPrimitives';

interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    heading: '1. Project scope & data storage',
    paragraphs: [
      'CampusFix is a student-developed campus maintenance reporting platform built for the University of Ghana community (DCIT323). In this web app, accounts, reports, photos, work orders, notifications, and activity logs are stored locally inside your browser so you can use Student, Maintenance Staff, and Administrator workflows seamlessly without sending personal data to a third-party server.',
      'For your privacy, avoid uploading sensitive personal documents, identification cards, or private photographs when submitting sample maintenance reports.',
    ],
  },
  {
    id: 'collected',
    heading: '2. Information CampusFix collects',
    paragraphs: [
      'When connected to a production campus deployment, CampusFix is designed to process only the information required to triage, route, and resolve facility issues:',
    ],
    bullets: [
      'Account details such as full name, institutional email address, and assigned role (Student, Maintenance Staff, or Administrator).',
      'Maintenance report details including category, description, building/room location, optional uploaded photos, and status history.',
      'Community engagement signals such as "Me too" report endorsements to help prioritise widely affecting issues.',
      'Operational audit records showing which staff member or administrator assigned, updated, or resolved a work order.',
    ],
  },
  {
    id: 'visibility',
    heading: '3. Who can see your reports',
    paragraphs: [
      'CampusFix enforces role-based visibility so sensitive internal notes remain separate from public updates:',
    ],
    bullets: [
      'Students see their own submitted reports in full, plus limited open report summaries in Nearby Issues to avoid duplicate submissions.',
      'Maintenance Staff see work orders assigned to their team, including internal assignment notes and uploaded issue photographs.',
      'Administrators oversee incoming reports, team assignments, categories, and platform activity across campus buildings.',
    ],
  },
  {
    id: 'retention',
    heading: '4. Data retention & your controls',
    paragraphs: [
      'You can edit or withdraw any report while its status remains Submitted. Because records in this version are saved on your device, you can clear all stored data at any time through your browser site settings or from the Administrator Settings screen.',
      'When deployed with institutional hosting, CampusFix supports encrypted transport (HTTPS), formal retention schedules, and server-side access controls.',
    ],
  },
];

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'acceptance',
    heading: '1. Using CampusFix',
    paragraphs: [
      'By accessing CampusFix, you agree to use the platform responsibly for reporting and tracking campus facility maintenance issues. CampusFix is currently presented as a student-developed software project demonstrating a structured reporting workflow.',
      'For urgent life-safety emergencies, fires, electrical hazards, or medical incidents, always contact University security or emergency services directly rather than waiting for a maintenance ticket update.',
    ],
  },
  {
    id: 'accounts',
    heading: '2. Accounts & role access',
    paragraphs: [
      'Public registration is available for Student accounts only. Maintenance Staff and Administrator accounts are provisioned internally to protect triage and work-order permissions.',
    ],
    bullets: [
      'Keep your sign-in credentials private and sign out on shared devices.',
      'Do not attempt to impersonate staff, administrators, or other students.',
      'Provide accurate location details and respectful descriptions when submitting reports.',
    ],
  },
  {
    id: 'submissions',
    heading: '3. Reports, photos & "Me too" votes',
    paragraphs: [
      'Submitted reports should describe genuine physical maintenance problems (such as plumbing leaks, broken fixtures, lighting outages, or classroom furniture damage) and include only relevant photographs.',
    ],
    bullets: [
      'Supported photo formats are JPEG, PNG, and WebP (up to 5 photos, 10 MB each).',
      'Adding a "Me too" vote indicates that another person experiences the same issue; it does not formally verify a report or guarantee immediate dispatch.',
      'Resolved reports remain closed for record keeping. If a problem returns, please submit a new report.',
    ],
  },
  {
    id: 'disclaimer',
    heading: '4. Scope & institutional notice',
    paragraphs: [
      'CampusFix is an independent student-developed platform. Illustrative building names, staff entries, sample histories, and campus photographs do not represent official University of Ghana maintenance commitments or endorsement.',
      'Any campus-wide deployment requires approval by the relevant University facilities and legal offices.',
    ],
  },
];

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Use';
  const subtitle = isPrivacy
    ? 'How CampusFix handles report information, browser storage, and role-based visibility.'
    : 'Guidelines for submitting maintenance reports, managing accounts, and using CampusFix.';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [type]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1040px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0" aria-label="CampusFix home">
            <CampusLogoBadge />
          </Link>
          <div className="flex items-center gap-3 text-[14px] font-medium">
            <Link
              to={isPrivacy ? '/terms' : '/privacy'}
              className="text-slate-600 transition-colors hover:text-[#113569] hover:underline"
            >
              {isPrivacy ? 'Terms of Use' : 'Privacy Policy'}
            </Link>
            <Link
              to="/signin"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#1749cc]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <PageTransition pageKey={type} className="mx-auto max-w-[820px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#113569] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to CampusFix</span>
          </Link>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#1d5cf6]">
                {isPrivacy ? (
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1d5cf6]">
                  CampusFix · University of Ghana Project
                </p>
                <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-slate-900 sm:text-[32px]">
                  {title}
                </h1>
              </div>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{subtitle}</p>
            <p className="mt-2 text-[12px] font-medium text-slate-500">
              Last updated: December 2026
            </p>

            <hr className="my-7 border-slate-200" />

            <div className="space-y-8">
              {sections.map((section) => (
                <section key={section.id} aria-labelledby={`legal-${section.id}`}>
                  <h2
                    id={`legal-${section.id}`}
                    className="text-[18px] font-bold text-slate-900"
                  >
                    {section.heading}
                  </h2>
                  <div className="mt-2.5 space-y-3 text-[14px] leading-relaxed text-slate-700">
                    {section.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                  {section.bullets && (
                    <ul className="mt-3 space-y-2 pl-5 text-[14px] leading-relaxed text-slate-700 list-disc marker:text-[#1d5cf6]">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </PageTransition>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-4 px-4 text-[13px] text-slate-600 sm:px-6 lg:px-8">
          <p>CampusFix · Report it. Track it. Fix it.</p>
          <div className="flex items-center gap-5">
            <Link
              to="/privacy"
              className={
                isPrivacy ? 'font-semibold text-[#113569]' : 'hover:text-[#113569] hover:underline'
              }
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className={
                !isPrivacy ? 'font-semibold text-[#113569]' : 'hover:text-[#113569] hover:underline'
              }
            >
              Terms of Use
            </Link>
            <Link to="/nearby" className="hover:text-[#113569] hover:underline">
              Nearby Issues
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

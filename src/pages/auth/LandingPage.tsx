import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Droplets,
  FileText,
  Lightbulb,
  ListChecks,
  MapPin,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { CampusLogoBadge } from '../../components/common/CampusLogoBadge';
import { HeroSmartphoneMockup } from '../../components/landing/HeroSmartphoneMockup';
import { StudentWalkthroughPlayer } from '../../components/landing/StudentWalkthroughPlayer';
import { VerticalAdShowcase } from '../../components/landing/VerticalAdShowcase';
import {
  EASE_OUT_EXPO,
  Reveal,
  SPRING_SNAPPY,
  StaggerGroup,
  StaggerItem,
} from '../../components/motion/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';
import ugMainCampus from '../../assets/images/ug-main-campus.png';
import campusLifeHallsClean from '../../assets/images/campus_life_halls_clean_1797899082109.jpg';
import studentPhone from '../../assets/images/student-phone.png';
import maintenanceTech from '../../assets/images/maintenance-tech.png';

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#top' },
  { id: 'how-it-works', label: 'How it works', href: '#how-it-works' },
  { id: 'demo', label: 'Demo', href: '#demo' },
  { id: 'features', label: 'Features', href: '#features' },
  { id: 'about', label: 'About', href: '#about' },
];

const PROBLEM_CARDS = [
  {
    icon: Search,
    title: 'Reports are hard to track',
    body: 'When a problem is reported by message or in passing, there may be no single place to see what happened to it.',
  },
  {
    icon: MapPin,
    title: 'Issues may not reach the right team',
    body: 'A report passed from person to person can miss the maintenance team that needs to act on it.',
  },
  {
    icon: Bell,
    title: 'Students may not know if it is being handled',
    body: 'Without status updates, a reporter is left guessing whether anyone has seen the problem.',
  },
];

const STATUS_PATH_ITEMS = [
  { label: 'Submitted', tone: 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]' },
  { label: 'Under review', tone: 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]' },
  { label: 'Assigned', tone: 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]' },
  { label: 'In progress', tone: 'bg-[#f5f3ff] border-[#ddd6fe] text-[#6d28d9]' },
  { label: 'Resolved', tone: 'bg-[#ecfdf5] border-[#a7f3d0] text-[#047857]' },
];

const ABOUT_PILLARS = [
  {
    icon: ListChecks,
    title: 'Clear by design',
    body: 'Plain language, one task per step and the same five statuses for every report.',
  },
  {
    icon: Check,
    title: 'Accessible by design',
    body: 'Colour contrast designed to WCAG 2.2 AA, status never shown by colour alone, and large touch targets.',
  },
  {
    icon: Bell,
    title: 'Honest about progress',
    body: 'Students see the real status of a report and its history, with no hidden steps.',
  },
];

/**
 * Official CampusFix Landing Page faithfully implementing the 3-page Figma PDF
 * (Desktop, Tablet, and Mobile layouts) with exact extracted campus photography
 * and live links into Student, Staff, and Admin auth flows.
 */
export function LandingPage() {
  const { user, signOut } = useAuth();
  const prefersReduced = useReducedMotion();
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const sections = ['how-it-works', 'demo', 'features', 'about']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const updateActive = () => {
      const scrollY = window.scrollY;
      if (scrollY < 320) {
        setActiveSection('home');
        return;
      }
      let current = 'home';
      for (const section of sections) {
        if (section.offsetTop - 160 <= scrollY) {
          current = section.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const workspaceHome =
    user?.role === 'admin'
      ? '/admin/reports'
      : user?.role === 'staff'
        ? '/staff/assigned'
        : '/reports';
  const workspaceLabel =
    user?.role === 'admin'
      ? 'Admin workspace'
      : user?.role === 'staff'
        ? 'Staff workspace'
        : 'My reports';

  const scrollToSection = (href: string) => {
    if (href === '#top') {
      setActiveSection('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const id = href.replace('#', '');
    setActiveSection(id);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      {/* Top Sticky Header — Desktop single row; Tablet & Mobile two-row nav matching Figma */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-8">
              <Link
                to="/"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#top');
                }}
                aria-label="CampusFix home"
                className="shrink-0"
              >
                <CampusLogoBadge />
              </Link>

              <nav aria-label="Landing sections" className="hidden items-center gap-6 lg:flex">
                {NAV_LINKS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(item.href);
                      }}
                      className={`relative py-1 text-[14px] transition-colors ${
                        isActive
                          ? 'font-semibold text-[#113569]'
                          : 'font-medium text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="landing-nav-underline"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-x-0 -bottom-[18px] h-[2px] rounded-full bg-[#1d5cf6]"
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={signOut}
                    className="hidden h-10 items-center justify-center rounded-lg px-3 text-[14px] font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:inline-flex"
                  >
                    Sign out
                  </button>
                  <Link
                    to={workspaceHome}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc]"
                  >
                    {workspaceLabel}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    className="inline-flex h-10 items-center justify-center rounded-lg px-3 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-100 sm:px-3.5"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1d5cf6] px-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] sm:px-4"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Tablet & Mobile secondary navigation strip matching Figma Pages 2 & 3 */}
          <nav
            aria-label="Landing sections mobile"
            className="flex items-center gap-5 overflow-x-auto border-t border-slate-100 py-2.5 lg:hidden"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className={`relative shrink-0 pb-1 text-[13px] transition-colors ${
                    isActive
                      ? 'font-semibold text-[#113569]'
                      : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="landing-mobile-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#1d5cf6]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main>
        {/* 1. HERO SECTION — Subtle slow-moving University of Ghana aerial backdrop under measured navy scrim */}
        <section className="relative overflow-hidden bg-[#081a33] pb-16 pt-10 text-white sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16">
          <motion.img
            src={ugMainCampus}
            alt=""
            aria-hidden="true"
            initial={{ scale: 1.04, x: 0 }}
            animate={
              prefersReduced
                ? { scale: 1.04, x: 0 }
                : { scale: [1.04, 1.11, 1.04], x: ['0%', '-2%', '0%'] }
            }
            transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07172d]/94 via-[#0c2340]/82 to-[#0c2340]/60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07172d]/40 via-transparent to-[#07172d]/58"
          />

          <div className="relative z-10 mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <div className="lg:col-span-6">
              <Reveal immediate distance={14}>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] font-medium text-blue-100/90 sm:text-[13px]">
                  <Building2 className="h-4 w-4 shrink-0 text-[#60a5fa]" aria-hidden="true" />
                  <span className="whitespace-nowrap">University of Ghana</span>
                  <span aria-hidden="true" className="text-blue-200/60">
                    ·
                  </span>
                  <span className="whitespace-nowrap">Maintenance reporting</span>
                </p>
              </Reveal>

              <Reveal immediate delay={0.07} distance={18}>
                <h1 className="mt-5 text-balance text-[34px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[42px] lg:text-[48px]">
                  A better way to report and resolve campus maintenance issues.
                </h1>
              </Reveal>

              <Reveal immediate delay={0.14} distance={16}>
                <p className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-blue-50/90 sm:text-[16px]">
                  From broken lights to leaking pipes, CampusFix helps students report campus
                  maintenance problems and follow their progress from submission to resolution.
                </p>
              </Reveal>

              <Reveal immediate delay={0.21} distance={14}>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    to={user ? workspaceHome : '/register'}
                    className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white shadow-[0_8px_22px_-8px_rgba(29,92,246,0.75)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#316bf7] active:translate-y-0 active:scale-[0.99]"
                  >
                    {user ? workspaceLabel : 'Get started'}
                  </Link>
                  <a
                    href="#how-it-works"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('#how-it-works');
                    }}
                    className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white/30 bg-white/10 px-6 text-[14px] font-medium text-white backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/18 active:translate-y-0 active:scale-[0.99]"
                  >
                    See how it works
                  </a>
                </div>
              </Reveal>

              <Reveal immediate delay={0.28} distance={12}>
                <ul className="mt-7 space-y-2.5 text-[13px] text-blue-100/90">
                  {[
                    'Report in five short steps',
                    'Follow every report through five clear statuses',
                    'See what is already reported nearby',
                  ].map((point) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#6ee7b7]" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            {/* Right Realistic Smartphone Mockup + Floating Status Card directly over dark campus backdrop */}
            <div className="lg:col-span-6">
              <HeroSmartphoneMockup embeddedOnDark />
            </div>
          </div>
        </section>

        {/* 2. THE PROBLEM */}
        <section className="border-y border-slate-100 bg-[#f8fafc] py-16 sm:py-20">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-[680px] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                The problem
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                Reporting a campus problem should not mean wondering what happens next.
              </h2>
              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-600">
                Informal reporting can leave students and maintenance teams working from partial
                information. CampusFix is designed to close that gap.
              </p>
            </Reveal>

            <StaggerGroup inView stagger={0.08} className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {PROBLEM_CARDS.map(({ icon: Icon, title, body }) => (
                <StaggerItem
                  key={title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_-14px_rgba(15,23,42,0.16)]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#fef3c7] text-[#b45309]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[16px] font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{body}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal delay={0.12}>
              <p className="mt-6 text-center text-[11px] text-slate-500">
                These points describe the problem CampusFix is designed to address. They are not
                findings about any specific institution.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 3. THE SOLUTION */}
        <section className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            <Reveal className="order-2 lg:order-1 lg:col-span-6">
              <div className="relative mx-auto max-w-[460px]">
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#f1f5f9] pt-6">
                  <img
                    src={studentPhone}
                    alt="Student using a smartphone to report a campus maintenance issue"
                    className="mx-auto max-h-[380px] w-full object-contain mix-blend-multiply"
                  />
                </div>

                {/* Floating confirmation card matching Figma */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT_EXPO }}
                  className="relative z-10 -mt-12 ml-2 mr-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.16)] sm:-ml-4 sm:max-w-[330px]"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13px] font-semibold text-slate-900">Report submitted</p>
                      <p className="text-[12px] text-slate-600">
                        Reference CF-1042 · Status: Submitted
                      </p>
                    </div>
                  </div>
                  <X className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </motion.div>

                <p className="mt-3 text-[11px] text-slate-500">
                  Sample confirmation shown for illustration
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="order-1 lg:order-2 lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                The solution
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                One place to report, route and follow every issue.
              </h2>
              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-600">
                CampusFix brings reporting, assignment and progress tracking together, so a problem
                has a clear route from the student who spots it to the team that fixes it.
              </p>

              <ul className="mt-6 space-y-4">
                {[
                  {
                    title: 'Structured reports',
                    body: 'Category, description, location and optional photographs, in five short steps.',
                  },
                  {
                    title: 'A defined path',
                    body: 'Submitted, Under review, Assigned, In progress, Resolved. The same five statuses for every report.',
                  },
                  {
                    title: 'Updates you can follow',
                    body: 'Open My reports at any time to see where a report is and what has been said about it.',
                  },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-[14px] leading-relaxed text-slate-600">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={user ? workspaceHome : '/register'}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-[#1d5cf6] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc]"
                >
                  {user ? workspaceLabel : 'Get started'}
                </Link>
                <Link
                  to={user ? '/nearby' : '/signin'}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-6 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
                >
                  {user ? 'View Nearby' : 'Sign in'}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 4. HOW IT WORKS (Dark Navy Band) */}
        <section
          id="how-it-works"
          className="scroll-mt-24 bg-[#0c2340] py-16 text-white sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-[660px] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-blue-300">
                How it works
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-white sm:text-[36px]">
                From report to resolution in four steps.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-blue-100/85">
                Every report follows the same route, so students always know what comes next.
              </p>
            </Reveal>

            <StaggerGroup inView stagger={0.08} className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {/* Step 1 */}
              <StaggerItem className="flex flex-col rounded-xl bg-white p-5 text-slate-900 transition-transform duration-200 hover:-translate-y-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f356a] text-[14px] font-bold text-white">
                  1
                </span>
                <h3 className="mt-4 text-[16px] font-bold">Report an issue</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  Submit a description, category, location and optional photographs.
                </p>
                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between rounded-lg border border-[#1d5cf6] bg-[#eff6ff] px-3 py-2.5 text-[12px] font-medium text-[#113569]">
                    <span className="flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
                      Lighting
                    </span>
                    <Check className="h-3.5 w-3.5 text-[#1d5cf6]" aria-hidden="true" />
                  </div>
                </div>
              </StaggerItem>

              {/* Step 2 */}
              <StaggerItem className="flex flex-col rounded-xl bg-white p-5 text-slate-900 transition-transform duration-200 hover:-translate-y-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f356a] text-[14px] font-bold text-white">
                  2
                </span>
                <h3 className="mt-4 text-[16px] font-bold">Review and assignment</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  The report is reviewed and assigned to the appropriate maintenance team.
                </p>
                <div className="mt-auto pt-4">
                  <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      Under review
                    </span>
                    <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                      <UserCheck className="h-3 w-3" aria-hidden="true" />
                      Assigned
                    </span>
                  </div>
                </div>
              </StaggerItem>

              {/* Step 3 */}
              <StaggerItem className="flex flex-col rounded-xl bg-white p-5 text-slate-900 transition-transform duration-200 hover:-translate-y-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f356a] text-[14px] font-bold text-white">
                  3
                </span>
                <h3 className="mt-4 text-[16px] font-bold">Track progress</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  Follow status changes and updates from your phone or computer.
                </p>
                <div className="mt-auto pt-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((dot) => (
                        <div key={dot} className="flex flex-1 items-center gap-1">
                          <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#1d5cf6] text-white">
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                          </span>
                          <span className="h-0.5 flex-1 bg-[#1d5cf6]" />
                        </div>
                      ))}
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#1d5cf6] bg-white" />
                      <span className="h-0.5 flex-1 bg-slate-200" />
                      <span className="h-3 w-3 shrink-0 rounded-full bg-slate-200" />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-[#113569]">In progress</span>
                      <span className="text-slate-500">Step 4 of 5</span>
                    </div>
                  </div>
                </div>
              </StaggerItem>

              {/* Step 4 */}
              <StaggerItem className="flex flex-col rounded-xl bg-white p-5 text-slate-900 transition-transform duration-200 hover:-translate-y-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f356a] text-[14px] font-bold text-white">
                  4
                </span>
                <h3 className="mt-4 text-[16px] font-bold">Resolution</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  The maintenance team records the outcome and resolves the issue.
                </p>
                <div className="mt-auto pt-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-medium text-[#047857]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Resolved
                    </span>
                    <p className="mt-1.5 text-[11px] text-slate-600">
                      Outcome recorded by the team
                    </p>
                  </div>
                </div>
              </StaggerItem>
            </StaggerGroup>

            {/* Five statuses, one clear path bar */}
            <Reveal delay={0.1} className="mt-8 rounded-2xl border border-white/15 bg-white/8 px-5 py-6 text-center backdrop-blur-sm">
              <p className="text-[14px] font-semibold text-white">
                Five statuses, one clear path
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {STATUS_PATH_ITEMS.map((item, idx) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium ${item.tone}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {item.label}
                    </span>
                    {idx < STATUS_PATH_ITEMS.length - 1 && (
                      <ArrowRight
                        className="hidden h-3.5 w-3.5 text-blue-200/70 sm:inline"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-blue-100/80">
                Every report moves through the same five statuses, and students can see the current
                one at any time.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 4B. INTERACTIVE STUDENT WALKTHROUGH DEMO */}
        <section
          id="demo"
          className="scroll-mt-24 border-b border-slate-200/70 bg-[#f8fafc] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-10 max-w-[680px] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#1d5cf6]">
                See it in action
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                Watch a student go from sign-up to resolved.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Watch an automatic 42-second walkthrough—from creating a student account to
                tracking the repair. Tap the sound icon for narrated voiceover and music.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <StudentWalkthroughPlayer />
            </Reveal>

            <Reveal delay={0.1}>
              <VerticalAdShowcase />
            </Reveal>
          </div>
        </section>

        {/* 5. MAINTENANCE RESPONSE */}
        <section className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            <Reveal className="lg:col-span-6">
              <div className="relative mx-auto max-w-[460px]">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src={maintenanceTech}
                    alt="Maintenance technician inspecting ceiling electrical wiring"
                    className="aspect-[4/4.2] w-full object-cover object-top"
                  />
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT_EXPO }}
                  className="relative z-10 -mt-14 ml-auto mr-2 max-w-[270px] rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.2)] sm:-mr-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-medium text-[#047857]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Resolved
                      </span>
                      <p className="mt-1 text-[11px] text-slate-500">Sample update</p>
                    </div>
                    <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#1d4ed8]">
                      Public update
                    </span>
                  </div>
                  <p className="mt-2 text-[12px] font-medium text-slate-800">
                    The fault was repaired and tested.
                  </p>
                </motion.div>

                <p className="mt-3 text-[11px] text-slate-500">
                  Illustrative photograph and sample update. Not a University of Ghana maintenance
                  team.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6">
              <div className="flex items-center gap-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                  Maintenance response
                </p>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  Planned
                </span>
              </div>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                A clear handover to the people who fix things.
              </h2>
              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-600">
                Reports are reviewed and assigned to the appropriate maintenance team, who keep the
                status up to date as work progresses and record the outcome.
              </p>

              <ul className="mt-6 space-y-4">
                {[
                  {
                    title: 'Assigned to the right team',
                    body: 'Each report is routed to the team responsible for that kind of problem.',
                  },
                  {
                    title: 'Status updated as work progresses',
                    body: 'Students can see when work is assigned, started and finished.',
                  },
                  {
                    title: 'Resolution is always confirmed',
                    body: 'Marking a report resolved asks for confirmation, with an optional note and photographs as evidence.',
                  },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-[14px] leading-relaxed text-slate-600">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <Link
                to="/signin"
                className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#113569] hover:text-[#1d5cf6] hover:underline"
              >
                <span>Sign in to CampusFix</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* 6. FEATURES */}
        <section
          id="features"
          className="scroll-mt-24 border-y border-slate-100 bg-[#f8fafc] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-[680px] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                Features
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                Everything a student needs to report a problem and follow it through.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Each capability here is designed in CampusFix. Items marked Planned are on the
                roadmap and not yet designed in detail.
              </p>
            </Reveal>

            <StaggerGroup inView stagger={0.06} className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Feature 1 */}
              <StaggerItem className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]">
                <div className="flex h-[126px] items-center justify-center rounded-lg border border-slate-100 bg-[#f8fafc] p-4">
                  <div className="grid w-full grid-cols-2 gap-2.5">
                    <div className="relative rounded-lg border border-[#1d5cf6] bg-[#eff6ff] p-3 text-center">
                      <Check className="absolute right-1.5 top-1.5 h-3 w-3 text-[#1d5cf6]" aria-hidden="true" />
                      <Droplets className="mx-auto h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
                      <p className="mt-1 text-[11px] font-medium text-[#113569]">Plumbing</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-center">
                      <Lightbulb className="mx-auto h-4 w-4 text-slate-600" aria-hidden="true" />
                      <p className="mt-1 text-[11px] font-medium text-slate-700">Lighting</p>
                    </div>
                  </div>
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-slate-900">
                  Easy maintenance reporting
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  Five short steps: category, description, location, photos and a final review.
                </p>
              </StaggerItem>

              {/* Feature 2 */}
              <StaggerItem className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]">
                <div className="flex h-[126px] flex-col justify-center gap-2 rounded-lg border border-slate-100 bg-[#f8fafc] p-4">
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-slate-100 text-[10px] text-slate-500">
                        IMG
                      </span>
                      <div>
                        <p className="text-[11px] font-medium text-slate-800">File name</p>
                        <p className="text-[10px] text-emerald-700">Uploaded</p>
                      </div>
                    </div>
                    <Trash2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-medium text-slate-800">File name</p>
                      <X className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    </div>
                    <p className="text-[10px] text-slate-500">Uploading…</p>
                    <div className="mt-1 h-1 w-full rounded-full bg-slate-100">
                      <div className="h-full w-2/3 rounded-full bg-[#1d5cf6]" />
                    </div>
                  </div>
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-slate-900">Photo evidence</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  Add up to five photos (JPEG, PNG or WebP, up to 10 MB each) to show what is wrong.
                </p>
              </StaggerItem>

              {/* Feature 3 */}
              <StaggerItem className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]">
                <div className="flex h-[126px] flex-col justify-center rounded-lg border border-slate-100 bg-[#f8fafc] p-4">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-800">Building or area</span>
                    <span className="text-slate-500">Required</span>
                  </div>
                  <div className="mt-1.5 flex h-9 items-center justify-between rounded-lg border border-slate-300 bg-white px-3 text-[12px] text-slate-800">
                    <span>Building A</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-500">Choose the closest match.</p>
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-slate-900">Pinpoint the location</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  Choose the building or area and add a room or floor so the team can find the
                  problem.
                </p>
              </StaggerItem>

              {/* Feature 4 */}
              <StaggerItem className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]">
                <div className="flex h-[126px] flex-col justify-center rounded-lg border border-slate-100 bg-[#f8fafc] p-4">
                  <div className="mx-auto mb-2.5 inline-flex items-center gap-1 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                    Assigned
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2].map((dot) => (
                      <div key={dot} className="flex flex-1 items-center gap-1">
                        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#1d5cf6] text-white">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                        <span className="h-0.5 flex-1 bg-[#1d5cf6]" />
                      </div>
                    ))}
                    <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#1d5cf6] bg-white" />
                    <span className="h-0.5 flex-1 bg-slate-200" />
                    <span className="h-3 w-3 shrink-0 rounded-full bg-slate-200" />
                    <span className="h-0.5 flex-1 bg-slate-200" />
                    <span className="h-3 w-3 shrink-0 rounded-full bg-slate-200" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-[#113569]">Assigned</span>
                    <span className="text-slate-500">Step 3 of 5</span>
                  </div>
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-slate-900">Clear status tracking</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  See every report in My reports with its current status and a full history of
                  updates.
                </p>
              </StaggerItem>

              {/* Feature 5 */}
              <StaggerItem className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]">
                <div className="flex h-[126px] items-center justify-center rounded-lg border border-slate-100 bg-[#f8fafc] p-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2 text-[13px] font-semibold text-[#113569]">
                    <Check className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
                    <span>Me too</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#1d5cf6]">
                      4
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 text-[16px] font-bold text-slate-900">
                  Nearby issues and Me too
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  See what is already reported nearby and add your voice. One vote per person, and
                  a vote never verifies a report.
                </p>
              </StaggerItem>

              {/* Feature 6 */}
              <StaggerItem className="rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)]">
                <div className="flex h-[126px] flex-col items-center justify-center gap-2 rounded-lg border border-slate-100 bg-[#f8fafc] p-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                      Assigned
                    </span>
                    <span className="rounded-full border border-[#ddd6fe] bg-[#f5f3ff] px-2.5 py-0.5 text-[11px] font-medium text-[#6d28d9]">
                      In progress
                    </span>
                  </div>
                  <span className="rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-medium text-[#047857]">
                    Resolved
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <h3 className="text-[16px] font-bold text-slate-900">Maintenance workflow</h3>
                  <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    Planned
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  Reports are reviewed, assigned to a team and resolved with a recorded outcome and
                  optional evidence.
                </p>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </section>

        {/* 7. CAMPUS LIFE */}
        <section className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            <Reveal className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={campusLifeHallsClean}
                  alt="Aerial view of modern university residence halls with white facades and terracotta roofs"
                  className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500">
                Illustrative aerial view of university residence halls and campus walkways.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                Campus life
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[34px]">
                Built for how a campus really works.
              </h2>
              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-600">
                Halls, lecture buildings, libraries and open spaces all depend on things working.
                CampusFix gives a problem anywhere on campus a clear route to the people who can
                fix it.
              </p>
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#how-it-works');
                }}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-50"
              >
                See how it works
              </a>
            </Reveal>
          </div>
        </section>

        {/* 8. BUILT FOR THE CAMPUS COMMUNITY (Three Role Cards with live entry links) */}
        <section className="border-y border-slate-100 bg-[#f8fafc] py-16 sm:py-20">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-[680px] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                Built for the campus community
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                One campus. Three teams. A clearer way to get things fixed.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                CampusFix gives each group a clear role in moving a maintenance report from
                submission to resolution.
              </p>
            </Reveal>

            <StaggerGroup inView stagger={0.08} className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {/* Students */}
              <StaggerItem className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.16)]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1d5cf6]">
                  Report with confidence
                </p>
                <h3 className="mt-2 text-[18px] font-bold text-slate-900">For students</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  Share a maintenance issue with its category, location and optional photos. Then
                  return to My Reports to follow status changes and updates.
                </p>
                <ul className="mt-4 space-y-2 text-[13px] text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1d5cf6]" />
                    Submit a structured report
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1d5cf6]" />
                    Track progress in one place
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1d5cf6]" />
                    See nearby reported issues
                  </li>
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-[13px] font-medium">
                  <Link
                    to="/signin"
                    className="inline-flex items-center gap-1 text-[#1d4ed8] hover:underline"
                  >
                    Sign in <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link to="/register" className="text-slate-600 hover:text-slate-900 hover:underline">
                    Create account
                  </Link>
                </div>
              </StaggerItem>

              {/* Maintenance Staff */}
              <StaggerItem className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.16)]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#113569]">
                  Know what needs action
                </p>
                <h3 className="mt-2 text-[18px] font-bold text-slate-900">
                  For maintenance staff
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  Work from assigned reports, review the details and record progress so the people
                  who reported an issue can see what is happening.
                </p>
                <ul className="mt-4 space-y-2 text-[13px] text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#113569]" />
                    View assigned work orders
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#113569]" />
                    Update repair progress
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#113569]" />
                    Record resolution notes and evidence
                  </li>
                </ul>
                <div className="mt-auto border-t border-slate-100 pt-4 text-[13px] font-medium">
                  <Link
                    to="/signin"
                    className="inline-flex items-center gap-1 text-[#113569] hover:text-[#1d5cf6] hover:underline"
                  >
                    Sign in <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>

              {/* Administrators */}
              <StaggerItem className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_-16px_rgba(15,23,42,0.16)]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-700">
                  Coordinate the response
                </p>
                <h3 className="mt-2 text-[18px] font-bold text-slate-900">For administrators</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                  Review incoming reports, route issues to the appropriate teams and oversee the
                  maintenance workflow across the platform.
                </p>
                <ul className="mt-4 space-y-2 text-[13px] text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Triage and assign reports
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Manage teams and categories
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Monitor report activity
                  </li>
                </ul>
                <div className="mt-auto border-t border-slate-100 pt-4 text-[13px] font-medium">
                  <Link
                    to="/signin"
                    className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-900 hover:underline"
                  >
                    Sign in <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </section>

        {/* 9. ABOUT */}
        <section id="about" className="scroll-mt-24 bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-[680px] text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-500">
                About
              </p>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-slate-900 sm:text-[36px]">
                A student-developed platform for clearer campus maintenance.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                CampusFix is a student-developed project that aims to make reporting a campus
                maintenance problem simpler, and following it to resolution clearer. It is built
                around three ideas.
              </p>
            </Reveal>

            <StaggerGroup inView stagger={0.08} className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {ABOUT_PILLARS.map(({ icon: Icon, title, body }) => (
                <StaggerItem
                  key={title}
                  className="rounded-xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_-14px_rgba(15,23,42,0.14)]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eff6ff] text-[#113569]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[16px] font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{body}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>

        {/* 10. FINAL NAVY CTA BANNER */}
        <section className="bg-[#0c2340] py-14 text-white sm:py-16">
          <Reveal className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div className="max-w-[540px]">
              <h2 className="text-[26px] font-bold leading-[1.2] tracking-[-0.02em] sm:text-[32px]">
                Ready to report a campus maintenance problem?
              </h2>
              <p className="mt-2 text-[15px] text-blue-100/85">
                Create an account or sign in to report a problem and follow it to resolution.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={user ? workspaceHome : '/register'}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-6 text-[14px] font-semibold text-[#0c2340] transition-all duration-150 hover:-translate-y-0.5 hover:bg-blue-50 active:translate-y-0 active:scale-[0.99]"
              >
                {user ? workspaceLabel : 'Get started'}
              </Link>
              <Link
                to={user ? '/nearby' : '/signin'}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-white/30 bg-transparent px-6 text-[14px] font-medium text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0 active:scale-[0.99]"
              >
                {user ? 'View Nearby' : 'Sign in'}
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      {/* 11. FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <CampusLogoBadge />
              <p className="mt-3 max-w-[340px] text-[13px] leading-relaxed text-slate-600">
                CampusFix is a student-developed project. Photographs are shown for context and do
                not imply University endorsement.
              </p>
            </div>

            <div className="lg:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Explore
              </p>
              <ul className="mt-3 space-y-2 text-[14px] text-slate-700">
                {NAV_LINKS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(item.href);
                      }}
                      className="hover:text-[#113569] hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Account &amp; legal
              </p>
              <ul className="mt-3 space-y-2 text-[14px] text-slate-700">
                <li>
                  <Link to="/signin" className="hover:text-[#113569] hover:underline">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-[#113569] hover:underline">
                    Get started
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#113569] hover:underline">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#113569] hover:underline">
                    Terms of Use
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <p className="mt-10 border-t border-slate-100 pt-6 text-[11px] leading-relaxed text-slate-500">
            CampusFix is a student-developed campus maintenance reporting platform. Campus
            photographs are illustrative and do not imply official University endorsement. Read our{' '}
            <Link to="/privacy" className="underline hover:text-slate-700">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link to="/terms" className="underline hover:text-slate-700">
              Terms of Use
            </Link>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, List, MapPin, Plus, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CampusLogoBadge } from '../common/CampusLogoBadge';
import { NotificationBell } from '../common/NotificationBell';
import { SignInToVoteModal } from '../common/SignInToVoteModal';
import { DROPDOWN_MOTION, PageTransition, SPRING_SNAPPY } from '../motion/MotionPrimitives';

interface AppShellProps {
  children: ReactNode;
  hideBottomTabs?: boolean;
  hideTopNavLinks?: boolean;
  minimalHeader?: boolean;
}

export function AppShell({
  children,
  hideBottomTabs = false,
  hideTopNavLinks = false,
  minimalHeader = false,
}: AppShellProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const isStudent = user?.role === 'student';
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

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut();
    navigate('/');
  };

  const isMyReportsActive =
    location.pathname === '/reports' || location.pathname.startsWith('/reports/');
  const isNearbyActive =
    location.pathname === '/nearby' || location.pathname.startsWith('/nearby/');

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-[#0f356a] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white focus:shadow-lg print:hidden"
      >
        Skip to main content
      </a>
      {/* Header matching Figma A1/T1/D1 (signed out) and Pages 5–10 (signed in) */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 md:gap-10">
            <Link
              to={user ? workspaceHome : '/'}
              aria-label="CampusFix home"
              className="shrink-0"
            >
              <CampusLogoBadge />
            </Link>

            {user && isStudent && !hideTopNavLinks && !minimalHeader && (
              <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
                <Link
                  to="/reports"
                  className={`relative py-1 text-[15px] transition-colors ${
                    isMyReportsActive
                      ? 'font-semibold text-slate-900'
                      : 'font-medium text-slate-700 hover:text-slate-900'
                  }`}
                >
                  My reports
                  {isMyReportsActive && (
                    <motion.span
                      layoutId="student-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#1d5cf6]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
                <Link
                  to="/nearby"
                  className={`relative py-1 text-[15px] transition-colors ${
                    isNearbyActive
                      ? 'font-semibold text-slate-900'
                      : 'font-medium text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Nearby
                  {isNearbyActive && (
                    <motion.span
                      layoutId="student-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#1d5cf6]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </nav>
            )}

            {user && !isStudent && !hideTopNavLinks && !minimalHeader && (
              <nav className="hidden items-center gap-7 md:flex" aria-label="Workspace navigation">
                <Link
                  to={workspaceHome}
                  className="py-1 text-[15px] font-medium text-slate-700 transition-colors hover:text-slate-900"
                >
                  {workspaceLabel}
                </Link>
                <Link
                  to="/nearby"
                  className={`relative py-1 text-[15px] transition-colors ${
                    isNearbyActive
                      ? 'font-semibold text-slate-900'
                      : 'font-medium text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Nearby
                  {isNearbyActive && (
                    <motion.span
                      layoutId="student-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#1d5cf6]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </nav>
            )}

            {!user && !hideTopNavLinks && !minimalHeader && (
              <nav className="hidden items-center gap-7 md:flex" aria-label="Public navigation">
                <Link
                  to="/nearby"
                  className={`relative py-1 text-[15px] transition-colors ${
                    isNearbyActive
                      ? 'font-semibold text-slate-900'
                      : 'font-medium text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Nearby
                  {isNearbyActive && (
                    <motion.span
                      layoutId="student-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#1d5cf6]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              </nav>
            )}
          </div>

          {!minimalHeader && (
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  {isStudent ? (
                    <Link
                      to="/report"
                      className="hidden h-10 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] md:inline-flex"
                    >
                      Report an issue
                    </Link>
                  ) : (
                    <Link
                      to={workspaceHome}
                      className="hidden h-10 items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] md:inline-flex"
                    >
                      {workspaceLabel}
                    </Link>
                  )}

                  <NotificationBell />

                  <div ref={menuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setMenuOpen((prev) => !prev)}
                      aria-label="Account menu"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] text-[#1b3a6b] transition-colors hover:bg-[#dbeafe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
                    >
                      <User className="h-[18px] w-[18px] stroke-[2]" aria-hidden="true" />
                    </button>

                    <AnimatePresence>
                      {menuOpen && (
                        <motion.div
                          {...DROPDOWN_MOTION}
                          role="menu"
                          aria-label="Account"
                          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[232px] origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.10),0_4px_10px_-2px_rgba(15,23,42,0.05)]"
                        >
                          <div className="px-4 py-2 text-[13px] font-semibold text-slate-600">
                            Account
                          </div>

                          <Link
                            to={
                              isStudent
                                ? '/profile'
                                : user.role === 'staff'
                                  ? '/staff/profile'
                                  : '/admin/settings'
                            }
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center justify-between px-4 py-2.5 text-[15px] font-medium text-slate-900 transition-colors hover:bg-slate-50"
                          >
                            <span className="flex items-center gap-2.5">
                              <User className="h-4 w-4 text-slate-600" aria-hidden="true" />
                              <span>{user.role === 'admin' ? 'Settings' : 'Profile'}</span>
                            </span>
                            <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                          </Link>

                          <div className="my-1 border-t border-slate-100" />

                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleSignOut}
                            className="flex w-full items-center px-4 py-2.5 text-left text-[15px] font-medium text-slate-900 transition-colors hover:bg-slate-50"
                          >
                            Sign out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    className="inline-flex h-10 items-center justify-center rounded-lg px-3.5 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="hidden h-10 items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] sm:inline-flex"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 focus:outline-none ${
          isStudent && !hideBottomTabs && !minimalHeader ? 'pb-[84px] md:pb-12' : 'pb-12'
        }`}
      >
        <PageTransition pageKey={location.pathname}>{children}</PageTransition>
      </main>

      {/* Mobile Bottom Tab Bar matching Figma Pages 2, 9, and 10 (Student role only) */}
      {isStudent && !hideBottomTabs && !minimalHeader && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white md:hidden print:hidden"
        >
          <div className="mx-auto grid h-[72px] max-w-md grid-cols-3 items-center px-4">
            <Link
              to="/reports"
              className="flex flex-col items-center justify-center gap-1 py-1 text-[12px]"
            >
              <span
                className={`relative flex h-7 w-14 items-center justify-center rounded-full transition-colors ${
                  isMyReportsActive ? 'text-[#1b3a6b]' : 'text-slate-600'
                }`}
              >
                {isMyReportsActive && (
                  <motion.span
                    layoutId="student-mobile-tab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-slate-200/80"
                    aria-hidden="true"
                  />
                )}
                <List className="relative z-10 h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span
                className={
                  isMyReportsActive ? 'font-semibold text-[#1b3a6b]' : 'font-medium text-slate-700'
                }
              >
                My reports
              </span>
            </Link>

            <Link
              to="/report"
              className="flex flex-col items-center justify-center gap-1 py-1 text-[12px]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1d5cf6] text-white shadow-sm transition-transform active:scale-95">
                <Plus className="h-5 w-5 stroke-[2.25]" aria-hidden="true" />
              </span>
              <span className="font-semibold text-[#1b3a6b]">Report</span>
            </Link>

            <Link
              to="/nearby"
              className="flex flex-col items-center justify-center gap-1 py-1 text-[12px]"
            >
              <span
                className={`relative flex h-7 w-14 items-center justify-center rounded-full transition-colors ${
                  isNearbyActive ? 'text-[#1b3a6b]' : 'text-slate-600'
                }`}
              >
                {isNearbyActive && (
                  <motion.span
                    layoutId="student-mobile-tab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-slate-200/80"
                    aria-hidden="true"
                  />
                )}
                <MapPin className="relative z-10 h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span
                className={
                  isNearbyActive ? 'font-semibold text-[#1b3a6b]' : 'font-medium text-slate-700'
                }
              >
                Nearby
              </span>
            </Link>
          </div>
        </nav>
      )}

      <SignInToVoteModal />
    </div>
  );
}

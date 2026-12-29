import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Clock, List, User } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { NotificationBell } from '../common/NotificationBell';
import { DROPDOWN_MOTION, PageTransition, SPRING_SNAPPY } from '../motion/MotionPrimitives';

interface StaffShellProps {
  title: 'Assigned' | 'History' | 'Profile';
  children: ReactNode;
}

/**
 * Exact Maintenance Staff shell from Figma Pages 1, 4–9 (Desktop), 11–16 (Tablet), and 17–21 (Mobile).
 * Features a deep navy collapsible sidebar (#0f356a), white top bar, Account dropdown,
 * and 2-tab mobile bottom bar (Assigned, History).
 */
export function StaffShell({ title, children }: StaffShellProps) {
  const { signOut } = useAuth();
  const { settings } = useAdmin();
  const location = useLocation();
  const navigate = useNavigate();

  // Default expanded on desktop, collapsed rail on tablet (toggleable via chevron)
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const isAssignedActive =
    location.pathname === '/staff' ||
    location.pathname.startsWith('/staff/assigned') ||
    location.pathname.startsWith('/staff/jobs');
  const isHistoryActive = location.pathname.startsWith('/staff/history');

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut();
    navigate('/signin');
  };

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-[#0f356a] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white focus:shadow-lg print:hidden"
      >
        Skip to main content
      </a>
      {/* Navy Sidebar (Tablet & Desktop — hidden on Mobile) */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-[#0f356a] text-white transition-[width] duration-200 md:flex print:hidden ${
          sidebarExpanded ? 'w-[240px]' : 'w-[74px]'
        }`}
        aria-label="Staff navigation sidebar"
      >
        <div
          className={`flex h-16 items-center ${
            sidebarExpanded ? 'justify-between px-5' : 'justify-center px-2'
          }`}
        >
          {sidebarExpanded && (
            <Link
              to="/staff/assigned"
              className="truncate text-[18px] font-bold tracking-[-0.02em] text-white"
            >
              {settings.workspaceName}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarExpanded((prev) => !prev)}
            aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="flex h-8 w-8 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            {sidebarExpanded ? (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className={`mt-3 flex flex-col gap-1.5 ${sidebarExpanded ? 'px-3' : 'px-1.5'}`} aria-label="Staff navigation">
          <Link
            to="/staff/assigned"
            className={`relative flex items-center rounded-lg transition-colors ${
              sidebarExpanded
                ? 'gap-3 px-3.5 py-2.5 text-[14px]'
                : 'flex-col justify-center gap-1 px-1 py-2.5 text-[11px]'
            } ${
              isAssignedActive
                ? 'border border-white/20 bg-white/10 font-semibold text-white'
                : 'border border-transparent font-medium text-white/80 hover:bg-white/5 hover:text-white'
            }`}
          >
            {isAssignedActive && (
              <motion.span
                layoutId="staff-sidebar-active"
                transition={SPRING_SNAPPY}
                className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-white"
                aria-hidden="true"
              />
            )}
            <List className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span>Assigned</span>
          </Link>

          <Link
            to="/staff/history"
            className={`relative flex items-center rounded-lg transition-colors ${
              sidebarExpanded
                ? 'gap-3 px-3.5 py-2.5 text-[14px]'
                : 'flex-col justify-center gap-1 px-1 py-2.5 text-[11px]'
            } ${
              isHistoryActive
                ? 'border border-white/20 bg-white/10 font-semibold text-white'
                : 'border border-transparent font-medium text-white/80 hover:bg-white/5 hover:text-white'
            }`}
          >
            {isHistoryActive && (
              <motion.span
                layoutId="staff-sidebar-active"
                transition={SPRING_SNAPPY}
                className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-white"
                aria-hidden="true"
              />
            )}
            <Clock className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span>History</span>
          </Link>
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex items-center">
            <Link
              to="/staff/assigned"
              className="truncate text-[19px] font-bold tracking-[-0.02em] text-[#113569] md:hidden"
            >
              {settings.workspaceName}
            </Link>
            <span className="hidden text-[18px] font-semibold text-slate-900 md:inline">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] text-[#113569] transition-colors hover:bg-[#dbeafe]"
              >
                <User className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  {...DROPDOWN_MOTION}
                  role="menu"
                  aria-label="Account"
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-[232px] origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.10),0_4px_10px_-2px_rgba(15,23,42,0.05)]"
                >
                  <div className="px-4 py-2 text-[13px] font-semibold text-slate-600">Account</div>
                  <Link
                    to="/staff/profile"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-[15px] font-medium text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2.5">
                      <User className="h-4 w-4 text-slate-600" aria-hidden="true" />
                      <span>Profile</span>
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
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 bg-white pb-[84px] focus:outline-none md:pb-12">
          <PageTransition pageKey={location.pathname}>{children}</PageTransition>
        </main>
      </div>

      {/* Mobile 2-tab Bottom Navigation Bar (Pages 1, 17–21) */}
      <nav
        aria-label="Mobile staff navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white md:hidden print:hidden"
      >
        <div className="mx-auto grid h-[68px] max-w-md grid-cols-2 items-center px-6">
          <Link
            to="/staff/assigned"
            className="flex flex-col items-center justify-center gap-1 py-1 text-[12px]"
          >
            <span
              className={`relative flex h-7 w-14 items-center justify-center rounded-full transition-colors ${
                isAssignedActive ? 'text-[#113569]' : 'text-slate-600'
              }`}
            >
              {isAssignedActive && (
                <motion.span
                  layoutId="staff-mobile-tab"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-slate-200/80"
                  aria-hidden="true"
                />
              )}
              <List className="relative z-10 h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span
              className={
                isAssignedActive ? 'font-semibold text-[#113569]' : 'font-medium text-slate-700'
              }
            >
              Assigned
            </span>
          </Link>

          <Link
            to="/staff/history"
            className="flex flex-col items-center justify-center gap-1 py-1 text-[12px]"
          >
            <span
              className={`relative flex h-7 w-14 items-center justify-center rounded-full transition-colors ${
                isHistoryActive ? 'text-[#113569]' : 'text-slate-600'
              }`}
            >
              {isHistoryActive && (
                <motion.span
                  layoutId="staff-mobile-tab"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-slate-200/80"
                  aria-hidden="true"
                />
              )}
              <Clock className="relative z-10 h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span
              className={
                isHistoryActive ? 'font-semibold text-[#113569]' : 'font-medium text-slate-700'
              }
            >
              History
            </span>
          </Link>
        </div>
      </nav>
    </div>
  );
}

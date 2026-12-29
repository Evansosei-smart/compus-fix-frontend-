import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  List,
  Menu,
  SlidersHorizontal,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { NotificationBell } from '../common/NotificationBell';
import {
  BACKDROP_MOTION,
  DROPDOWN_MOTION,
  PageTransition,
  SPRING_PANEL,
  SPRING_SNAPPY,
} from '../motion/MotionPrimitives';

interface AdminShellProps {
  title: 'Overview' | 'Reports' | 'Categories' | 'Staff' | 'Settings';
  children: ReactNode;
}

const NAV_ITEMS = [
  { key: 'overview', label: 'Overview', to: '/admin/overview', icon: LayoutDashboard },
  { key: 'reports', label: 'Reports', to: '/admin/reports', icon: List },
  { key: 'categories', label: 'Categories', to: '/admin/categories', icon: Tag },
  { key: 'staff', label: 'Staff', to: '/admin/staff', icon: User },
  { key: 'settings', label: 'Settings', to: '/admin/settings', icon: SlidersHorizontal },
] as const;

/**
 * Admin workspace shell matching Figma PDF 3:
 * - Desktop (Pages 2–8): expanded navy sidebar (#0f356a), white top bar + Account menu
 * - Tablet (Pages 10–16): collapsed navy rail (expandable via chevron)
 * - Mobile (Pages 18–25): white top bar with Menu hamburger opening full-height slide-out navy drawer
 */
export function AdminShell({ title, children }: AdminShellProps) {
  const { signOut, user } = useAuth();
  const { settings } = useAdmin();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSidebarExpanded(event.matches);
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!menuOpen && !mobileDrawerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen, mobileDrawerOpen]);

  const activeKey = location.pathname.startsWith('/admin/overview')
    ? 'overview'
    : location.pathname.startsWith('/admin/categories')
      ? 'categories'
      : location.pathname.startsWith('/admin/staff')
        ? 'staff'
        : location.pathname.startsWith('/admin/settings')
          ? 'settings'
          : 'reports';

  const handleSignOut = () => {
    setMenuOpen(false);
    setMobileDrawerOpen(false);
    signOut();
    navigate('/signin');
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-[#0f356a] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white focus:shadow-lg print:hidden"
      >
        Skip to main content
      </a>
      {/* Desktop & Tablet Navy Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-[#0f356a] text-white transition-[width] duration-200 md:flex print:hidden ${
          sidebarExpanded ? 'w-[240px]' : 'w-[74px]'
        }`}
        aria-label="Admin navigation sidebar"
      >
        <div
          className={`flex h-16 items-center ${
            sidebarExpanded ? 'justify-between px-5' : 'justify-center px-2'
          }`}
        >
          {sidebarExpanded && (
            <Link
              to="/admin/reports"
              className="truncate text-[18px] font-bold tracking-[-0.02em] text-white"
            >
              {settings.workspaceName}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarExpanded((prev) => !prev)}
            aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            {sidebarExpanded ? (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          className={`mt-3 flex flex-col gap-1.5 ${sidebarExpanded ? 'px-3' : 'px-1.5'}`}
          aria-label="Admin navigation"
        >
          {NAV_ITEMS.map(({ key, label, to, icon: Icon }) => {
            const isActive = activeKey === key;
            return (
              <Link
                key={key}
                to={to}
                className={`relative flex items-center rounded-lg transition-colors ${
                  sidebarExpanded
                    ? 'gap-3 px-3.5 py-2.5 text-[14px]'
                    : 'flex-col justify-center gap-1 px-1 py-2.5 text-[11px]'
                } ${
                  isActive
                    ? 'border border-white/20 bg-white/10 font-semibold text-white'
                    : 'border border-transparent font-medium text-white/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-sidebar-active"
                    transition={SPRING_SNAPPY}
                    className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-white"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Slide-out Navy Drawer (Page 25) */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation menu">
            <motion.div
              {...BACKDROP_MOTION}
              className="fixed inset-0 bg-slate-900/45"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={SPRING_PANEL}
              className="relative z-10 flex h-full w-[264px] max-w-[82vw] flex-col bg-[#0f356a] text-white shadow-xl"
            >
              <div className="flex h-16 items-center gap-3 px-4">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/10"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
                <Link
                  to="/admin/reports"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="truncate text-[18px] font-bold tracking-[-0.02em] text-white"
                >
                  {settings.workspaceName}
                </Link>
              </div>

              <nav className="mt-2 flex flex-col gap-1.5 px-3" aria-label="Mobile admin navigation">
                {NAV_ITEMS.map(({ key, label, to, icon: Icon }) => {
                  const isActive = activeKey === key;
                  return (
                    <Link
                      key={key}
                      to={to}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`relative flex items-center gap-3 rounded-lg px-3.5 py-3 text-[15px] transition-colors ${
                        isActive
                          ? 'border border-white/20 bg-white/10 font-semibold text-white'
                          : 'border border-transparent font-medium text-white/85 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span
                          className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-white"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-white/15 p-4">
                <p className="truncate text-[13px] font-semibold text-white">
                  {user?.fullName || 'Administrator'}
                </p>
                <p className="truncate text-[12px] text-blue-100/80">{user?.email}</p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-3 w-full rounded-lg border border-white/25 px-3 py-2 text-[14px] font-medium text-white transition-colors hover:bg-white/10"
                >
                  Sign out
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link
              to="/admin/reports"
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
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-[236px] origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.10),0_4px_10px_-2px_rgba(15,23,42,0.05)]"
                >
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <p className="text-[13px] font-semibold text-slate-900">
                      {user?.fullName || 'Administrator'}
                    </p>
                    <p className="truncate text-[12px] text-slate-500">{user?.email}</p>
                  </div>
                  <Link
                    to="/admin/settings"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-[14px] font-medium text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2.5">
                      <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>Settings</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </Link>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center px-4 py-2.5 text-left text-[14px] font-medium text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 bg-[#f8fafc] pb-12 focus:outline-none">
          <PageTransition pageKey={location.pathname}>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}

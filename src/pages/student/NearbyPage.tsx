import { ChevronDown, Info, MapPin, Search, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CampusMap } from '../../components/common/CampusMap';
import { AppShell } from '../../components/layout/AppShell';
import { NearbyReportCard } from '../../components/reports/NearbyReportCard';
import { useAdmin } from '../../context/AdminContext';
import { useReports } from '../../context/ReportsContext';
import { useSearchShortcut } from '../../hooks/useSearchShortcut';
import {
  CORE_STATUSES,
  MAINTENANCE_CATEGORIES,
  type ReportStatus,
} from '../../types/campusfix';

/**
 * Nearby reports public screen matching Figma F1 (Mobile), T6 (Tablet), and D7 (Desktop).
 * Privacy rule: shows category, status, title, location, date, and Me too count ONLY.
 */
export function NearbyPage() {
  const { nearbyReports, nearbyUnavailable, toggleMeToo, openSignInPrompt } = useReports();
  const { buildings } = useAdmin();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'ALL'>('ALL');
  const [buildingFilter, setBuildingFilter] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  useSearchShortcut(searchInputRef);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return nearbyReports.filter((report) => {
      if (categoryFilter !== 'ALL' && report.category !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && report.status !== statusFilter) return false;
      if (buildingFilter && report.building.toLowerCase() !== buildingFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        report.title.toLowerCase().includes(q) ||
        report.reference.toLowerCase().includes(q) ||
        report.building.toLowerCase().includes(q) ||
        report.roomOrDetail.toLowerCase().includes(q) ||
        report.category.toLowerCase().includes(q)
      );
    });
  }, [nearbyReports, searchQuery, categoryFilter, statusFilter, buildingFilter]);

  const hasFilters = Boolean(
    searchQuery.trim() || categoryFilter !== 'ALL' || statusFilter !== 'ALL' || buildingFilter
  );

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setBuildingFilter(null);
  };

  const handleToggleBuilding = (buildingName: string) => {
    setBuildingFilter((prev) =>
      prev && prev.toLowerCase() === buildingName.toLowerCase() ? null : buildingName
    );
  };

  const handleToggleMeToo = async (reportId: string) => {
    const result = await toggleMeToo(reportId);
    if (!result.ok && result.reason === 'auth_required') {
      openSignInPrompt('/nearby');
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1440px] px-4 pt-7 sm:px-6 sm:pt-9 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[32px]">
            Nearby reports
          </h1>
          <button
            type="button"
            onClick={() => setMobileMapOpen((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <MapPin className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
            <span>{mobileMapOpen ? 'Hide map' : 'Show map'}</span>
          </button>
        </div>

        {!bannerDismissed && (
          <div className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-[13px] leading-relaxed text-[#1e3a8a]">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
              <p>
                <span className="font-semibold">About Me too</span> — Me too adds your voice to a
                report that already exists. It does not verify the report, and you can vote once.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss About Me too notice"
              className="rounded p-1 text-[#1d4ed8] hover:bg-blue-100/70"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Filter bar */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6 lg:col-span-5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search nearby reports… (press /)"
              aria-label="Search nearby reports"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="relative sm:col-span-3 lg:col-span-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-8 text-[13px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">All categories</option>
              {MAINTENANCE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <div className="relative sm:col-span-3 lg:col-span-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'ALL')}
              className="h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-8 text-[13px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">All statuses</option>
              {CORE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          {hasFilters && (
            <div className="sm:col-span-12 lg:col-span-1">
              <button
                type="button"
                onClick={clearFilters}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {buildingFilter && (
          <div className="mt-3 flex items-center gap-2 text-[12px] text-slate-600">
            <span>Filtered by building:</span>
            <button
              type="button"
              onClick={() => setBuildingFilter(null)}
              className="inline-flex items-center gap-1 rounded-md border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 font-medium text-[#1d4ed8] hover:bg-blue-100"
            >
              <span>{buildingFilter}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {mobileMapOpen && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:hidden">
            <CampusMap
              reports={filteredReports}
              buildings={buildings}
              activeBuildingFilter={buildingFilter}
              onBuildingFilterToggle={handleToggleBuilding}
            />
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {nearbyUnavailable ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center">
                <p className="text-[15px] font-semibold text-amber-900">
                  Nearby reports feed is not available yet
                </p>
                <p className="mt-1 text-[14px] text-amber-800">
                  The connected backend does not yet provide GET /api/reports/public.
                </p>
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-[15px] font-semibold text-slate-900">
                  {hasFilters ? 'No reports match these filters' : 'No nearby public reports'}
                </p>
                <p className="mt-1 text-[14px] text-slate-600">
                  {hasFilters
                    ? 'Try clearing your search, category, status, or building filter.'
                    : 'Reports submitted by other students will appear here without personal details.'}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-1">
                {filteredReports.map((report) => (
                  <NearbyReportCard
                    key={report.id}
                    report={report}
                    onToggleMeToo={(id) => void handleToggleMeToo(id)}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <CampusMap
                reports={filteredReports}
                buildings={buildings}
                activeBuildingFilter={buildingFilter}
                onBuildingFilterToggle={handleToggleBuilding}
              />
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, Search } from 'lucide-react';
import { PriorityIndicator } from '../../components/common/PriorityIndicator';
import { StatusBadge } from '../../components/common/StatusBadge';
import { StaffShell } from '../../components/layout/StaffShell';
import { useStaff } from '../../context/StaffContext';
import type { WorkOrderPriority } from '../../types/staff';
import { formatLocationLine } from '../../utils/campusfix';

/**
 * Maintenance Staff History list matching Figma PDF:
 * Page 8 (Desktop), Page 15 (Tablet), Page 20 (Mobile).
 */
export function StaffHistoryPage() {
  const { buckets } = useStaff();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState<WorkOrderPriority | 'All'>('All');

  const categories = useMemo(
    () => Array.from(new Set(buckets.resolved.map((o) => o.category))).sort(),
    [buckets.resolved]
  );

  const filteredResolved = useMemo(() => {
    const query = search.trim().toLowerCase();
    return buckets.resolved.filter((order) => {
      if (categoryFilter !== 'All' && order.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && order.priority !== priorityFilter) return false;
      if (query) {
        const haystack = [
          order.reference,
          order.title,
          order.category,
          order.building,
          order.roomOrDetail,
          order.description,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [buckets.resolved, categoryFilter, priorityFilter, search]);

  const hasFilters =
    search.trim().length > 0 || categoryFilter !== 'All' || priorityFilter !== 'All';

  return (
    <StaffShell title="History">
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-7 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-[26px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[28px]">
              History
            </h1>
            <p className="mt-1 text-[14px] text-slate-600">
              Review work orders you&apos;ve resolved.
            </p>
          </div>

          {buckets.resolved.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search resolved jobs"
                  aria-label="Search resolved work orders"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20 sm:w-56"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
              >
                <option value="All">All categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as WorkOrderPriority | 'All')}
                aria-label="Filter by priority"
                className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
              >
                <option value="All">All priorities</option>
                <option value="High">High priority</option>
                <option value="Medium">Medium priority</option>
                <option value="Low">Low priority</option>
              </select>
            </div>
          )}
        </div>

        <h2 className="mt-6 text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600">
          Resolved ({filteredResolved.length})
        </h2>

        {buckets.resolved.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-[15px] font-semibold text-slate-900">No resolved jobs yet</p>
            <p className="mt-1 text-[14px] text-slate-600">
              Completed work orders will appear here.
            </p>
          </div>
        ) : filteredResolved.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-[15px] font-semibold text-slate-900">
              No resolved jobs match your filters
            </p>
            <p className="mt-1 text-[14px] text-slate-600">
              Adjust your search or clear filters to browse all completed work orders.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('All');
                  setPriorityFilter('All');
                }}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
            {filteredResolved.map((order) => (
              <div key={order.id} className="flex flex-col gap-3">
                <article className="flex-1 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={order.status} />
                    <PriorityIndicator priority={order.priority} />
                  </div>

                  <div className="mt-3.5 flex items-start gap-3.5">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-slate-400">
                      {order.resolutionPhotos[0]?.dataUrl ? (
                        <img
                          src={order.resolutionPhotos[0].dataUrl}
                          alt={order.title}
                          className="h-full w-full rounded-lg object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        {order.category}
                      </p>
                      <h3 className="mt-0.5 text-[15px] font-bold leading-snug text-slate-900">
                        {formatLocationLine(order.building, order.roomOrDetail)}
                      </h3>
                      <p className="mt-1 text-[13px] leading-snug text-slate-600">
                        {order.description}
                      </p>
                      <p className="mt-1.5 text-[12px] text-slate-500">
                        {order.resolvedLabel ?? 'Resolved'}
                      </p>
                    </div>
                  </div>
                </article>

                <Link
                  to={`/staff/history/${encodeURIComponent(order.id)}`}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-slate-400 bg-white px-5 text-[14px] font-medium text-[#113569] transition-colors hover:bg-slate-50 md:w-auto md:self-start"
                >
                  View details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </StaffShell>
  );
}

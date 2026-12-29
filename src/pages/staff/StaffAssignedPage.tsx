import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCircle2, ChevronDown, Clock, Image as ImageIcon, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EASE_OUT_EXPO } from '../../components/motion/MotionPrimitives';
import { PriorityIndicator } from '../../components/common/PriorityIndicator';
import { StatusBadge } from '../../components/common/StatusBadge';
import { StaffShell } from '../../components/layout/StaffShell';
import {
  DeclineAssignmentModal,
  MarkResolvedModal,
} from '../../components/staff/StaffModals';
import { useStaff } from '../../context/StaffContext';
import { useToast } from '../../context/ToastContext';
import { useSearchShortcut } from '../../hooks/useSearchShortcut';
import type { ReportPhoto } from '../../types/campusfix';
import type { StaffWorkOrder, WorkOrderPriority } from '../../types/staff';
import { formatLocationLine } from '../../utils/campusfix';

type StaffSortOption = 'priority' | 'newest' | 'building';

const PRIORITY_RANK: Record<WorkOrderPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function WorkOrderCard({
  order,
  onAccept,
  onRequestDecline,
  onStart,
  onRequestResolve,
}: {
  order: StaffWorkOrder;
  onAccept: (id: string) => void;
  onRequestDecline: (id: string) => void;
  onStart: (id: string) => void;
  onRequestResolve: (id: string) => void;
}) {
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16, ease: EASE_OUT_EXPO } }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow duration-200 hover:shadow-[0_10px_24px_-16px_rgba(15,23,42,0.18)]"
    >
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={order.status} />
        <PriorityIndicator priority={order.priority} />
      </div>

      <Link
        to={`/staff/jobs/${encodeURIComponent(order.id)}`}
        className="mt-3.5 flex items-start gap-3.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-slate-400">
          {order.photos[0]?.dataUrl ? (
            <img
              src={order.photos[0].dataUrl}
              alt={order.title}
              className="h-full w-full rounded-lg object-cover"
            />
          ) : (
            <ImageIcon className="h-5 w-5" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {order.category} · {order.reference}
          </p>
          <h3 className="mt-0.5 text-[15px] font-bold leading-snug text-slate-900">
            {formatLocationLine(order.building, order.roomOrDetail)}
          </h3>
          <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-slate-600">
            {order.description}
          </p>
          <p className="mt-1.5 text-[12px] text-slate-500">{order.assignedLabel}</p>
        </div>
      </Link>

      {/* Assignment response banner (text line, never a 6th core status badge) */}
      {order.assignmentState === 'awaiting_response' && (
        <>
          <div className="mt-3.5 flex items-center gap-2 rounded-lg bg-[#f1f5f9] px-3 py-2 text-[12px] font-medium text-slate-700">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span>Assignment: awaiting your response</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onAccept(order.id)}
              className="h-11 rounded-lg bg-[#1d5cf6] text-[14px] font-medium text-white transition-all hover:bg-[#1749cc] active:scale-[0.98]"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => onRequestDecline(order.id)}
              className="h-11 rounded-lg border border-slate-400 bg-white text-[14px] font-medium text-[#113569] transition-all hover:bg-slate-50 active:scale-[0.98]"
            >
              Decline
            </button>
          </div>
        </>
      )}

      {order.assignmentState === 'accepted' && order.status === 'Assigned' && (
        <>
          <div className="mt-3.5 flex items-center gap-2 rounded-lg bg-[#f1f5f9] px-3 py-2 text-[12px] font-medium text-slate-700">
            <Check className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
            <span>Assignment: you accepted this job</span>
          </div>
          <button
            type="button"
            onClick={() => onStart(order.id)}
            className="mt-3 h-11 w-full rounded-lg bg-[#1d5cf6] text-[14px] font-medium text-white transition-all hover:bg-[#1749cc] active:scale-[0.98]"
          >
            Start work
          </button>
        </>
      )}

      {order.status === 'In progress' && (
        <button
          type="button"
          onClick={() => onRequestResolve(order.id)}
          className="mt-3.5 h-11 w-full rounded-lg bg-[#1d5cf6] text-[14px] font-medium text-white transition-all hover:bg-[#1749cc] active:scale-[0.98]"
        >
          Mark resolved
        </button>
      )}
    </motion.article>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-4" aria-hidden="true">
      <div className="flex justify-between">
        <div className="h-6 w-24 rounded-full bg-slate-200" />
        <div className="h-5 w-14 rounded bg-slate-100" />
      </div>
      <div className="mt-4 flex gap-3">
        <div className="h-16 w-16 rounded-lg bg-slate-100" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-20 rounded bg-slate-100" />
          <div className="h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-3 w-full rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 h-10 w-full rounded-lg bg-slate-100" />
    </div>
  );
}

/**
 * Maintenance Staff Assigned Work Orders board with search, priority filter, and sort.
 */
export function StaffAssignedPage() {
  const { buckets, loading, acceptJob, declineJob, startJob, resolveJob } = useStaff();
  const { showToast } = useToast();
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
  const [resolveTargetId, setResolveTargetId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<WorkOrderPriority | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<StaffSortOption>('priority');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  useSearchShortcut(searchInputRef);

  const filterAndSort = (list: StaffWorkOrder[]): StaffWorkOrder[] => {
    const q = search.trim().toLowerCase();
    const filtered = list.filter((order) => {
      if (priorityFilter !== 'ALL' && order.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        order.title.toLowerCase().includes(q) ||
        order.reference.toLowerCase().includes(q) ||
        order.building.toLowerCase().includes(q) ||
        order.roomOrDetail.toLowerCase().includes(q) ||
        order.category.toLowerCase().includes(q) ||
        order.description.toLowerCase().includes(q)
      );
    });
    const sorted = [...filtered];
    if (sortBy === 'priority') {
      sorted.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    } else if (sortBy === 'building') {
      sorted.sort((a, b) => a.building.localeCompare(b.building));
    }
    return sorted;
  };

  const filteredBuckets = useMemo(
    () => ({
      needsResponse: filterAndSort(buckets.needsResponse),
      accepted: filterAndSort(buckets.accepted),
      inProgress: filterAndSort(buckets.inProgress),
    }),
    [buckets, search, priorityFilter, sortBy]
  );

  const totalAssigned =
    buckets.needsResponse.length + buckets.accepted.length + buckets.inProgress.length;
  const filteredTotal =
    filteredBuckets.needsResponse.length +
    filteredBuckets.accepted.length +
    filteredBuckets.inProgress.length;
  const hasFilters = Boolean(search.trim() || priorityFilter !== 'ALL');

  const clearFilters = () => {
    setSearch('');
    setPriorityFilter('ALL');
    setSortBy('priority');
  };

  const handleAccept = (id: string) => {
    acceptJob(id);
    showToast('Work order accepted.');
  };

  const handleStart = (id: string) => {
    startJob(id);
    showToast('Work started — status updated to In progress.');
  };

  const handleConfirmDecline = () => {
    if (declineTargetId) {
      declineJob(declineTargetId);
      showToast('Assignment declined and returned to admin queue.', 'info');
    }
    setDeclineTargetId(null);
  };

  const handleConfirmResolve = (note: string, photos: ReportPhoto[]) => {
    if (resolveTargetId) {
      resolveJob(resolveTargetId, note, photos);
      showToast('Work order marked resolved.');
    }
    setResolveTargetId(null);
  };

  return (
    <StaffShell title="Assigned">
      <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-7 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold tracking-[-0.02em] text-slate-900 sm:text-[28px]">
              Assigned
            </h1>
            {!loading && totalAssigned > 0 && (
              <p className="mt-1 text-[13px] text-slate-500">
                Showing {filteredTotal} of {totalAssigned} open{' '}
                {totalAssigned === 1 ? 'work order' : 'work orders'}
              </p>
            )}
          </div>
        </div>

        {/* Search, Priority & Sort controls */}
        {!loading && totalAssigned > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-6 lg:col-span-5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assigned jobs… (press /)"
                aria-label="Search assigned jobs"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative sm:col-span-3 lg:col-span-3">
              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as WorkOrderPriority | 'ALL')
                }
                className="h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-8 text-[13px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All priorities</option>
                <option value="High">High priority</option>
                <option value="Medium">Medium priority</option>
                <option value="Low">Low priority</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>

            <div className="relative sm:col-span-3 lg:col-span-3">
              <select
                aria-label="Sort assigned jobs"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as StaffSortOption)}
                className="h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-8 text-[13px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="priority">Sort: Priority first</option>
                <option value="newest">Sort: Newest</option>
                <option value="building">Sort: Building A–Z</option>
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
        )}

        {loading && (
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3" role="status" aria-label="Loading work orders">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {!loading && totalAssigned === 0 && (
          <div className="mx-auto mt-16 flex max-w-[360px] flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ecfdf5] text-[#047857]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-[18px] font-bold text-slate-900">No work orders assigned</h2>
            <p className="mt-1.5 text-[14px] text-slate-600">New assignments will appear here.</p>
          </div>
        )}

        {!loading && totalAssigned > 0 && filteredTotal === 0 && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
            <h2 className="text-[16px] font-semibold text-slate-900">No matching work orders</h2>
            <p className="mt-1 text-[14px] text-slate-600">
              Try clearing your search or priority filter to see all assigned jobs.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && totalAssigned > 0 && filteredTotal > 0 && (
          <div className="mt-5 grid grid-cols-1 items-start gap-7 lg:grid-cols-3 lg:gap-5">
            {/* Column 1: NEEDS YOUR RESPONSE */}
            <section aria-labelledby="needs-response-heading" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  id="needs-response-heading"
                  className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600"
                >
                  Needs your response
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  {filteredBuckets.needsResponse.length}
                </span>
              </div>
              {filteredBuckets.needsResponse.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-[13px] text-slate-500">
                  No new assignments waiting.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-1">
                  <AnimatePresence initial={false} mode="popLayout">
                    {filteredBuckets.needsResponse.map((order) => (
                      <WorkOrderCard
                        key={order.id}
                        order={order}
                        onAccept={handleAccept}
                        onRequestDecline={setDeclineTargetId}
                        onStart={handleStart}
                        onRequestResolve={setResolveTargetId}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>

            {/* Column 2: ACCEPTED */}
            <section aria-labelledby="accepted-heading" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  id="accepted-heading"
                  className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600"
                >
                  Accepted
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  {filteredBuckets.accepted.length}
                </span>
              </div>
              {filteredBuckets.accepted.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-[13px] text-slate-500">
                  No accepted jobs queued.
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence initial={false} mode="popLayout">
                    {filteredBuckets.accepted.map((order) => (
                      <WorkOrderCard
                        key={order.id}
                        order={order}
                        onAccept={handleAccept}
                        onRequestDecline={setDeclineTargetId}
                        onStart={handleStart}
                        onRequestResolve={setResolveTargetId}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>

            {/* Column 3: IN PROGRESS */}
            <section aria-labelledby="in-progress-heading" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  id="in-progress-heading"
                  className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600"
                >
                  In progress
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  {filteredBuckets.inProgress.length}
                </span>
              </div>
              {filteredBuckets.inProgress.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-[13px] text-slate-500">
                  No jobs currently in progress.
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence initial={false} mode="popLayout">
                    {filteredBuckets.inProgress.map((order) => (
                      <WorkOrderCard
                        key={order.id}
                        order={order}
                        onAccept={handleAccept}
                        onRequestDecline={setDeclineTargetId}
                        onStart={handleStart}
                        onRequestResolve={setResolveTargetId}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <DeclineAssignmentModal
        open={Boolean(declineTargetId)}
        onCancel={() => setDeclineTargetId(null)}
        onConfirm={handleConfirmDecline}
      />

      <MarkResolvedModal
        open={Boolean(resolveTargetId)}
        onCancel={() => setResolveTargetId(null)}
        onConfirm={handleConfirmResolve}
      />
    </StaffShell>
  );
}

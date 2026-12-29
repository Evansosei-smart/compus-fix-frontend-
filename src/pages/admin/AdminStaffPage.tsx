import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ChevronDown, Pencil, Power, Search, X } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { BACKDROP_MOTION, MODAL_MOTION } from '../../components/motion/MotionPrimitives';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSearchShortcut } from '../../hooks/useSearchShortcut';
import { STAFF_TEAMS, type AdminStaffMember } from '../../types/admin';
import { filterAdminStaff } from '../../utils/admin';

/**
 * Admin Staff Directory with team filter, live open-job counts,
 * Edit team modal, and Deactivate / Reactivate confirmation.
 */
export function AdminStaffPage() {
  const { staff, reports, updateStaffTeam, setStaffActive } = useAdmin();
  const { isLiveBackend } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState<string>('ALL');
  const [editingMember, setEditingMember] = useState<AdminStaffMember | null>(null);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [statusTarget, setStatusTarget] = useState<AdminStaffMember | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  useSearchShortcut(searchInputRef);

  const openJobsByStaff = useMemo(() => {
    const counts = new Map<string, number>();
    for (const report of reports) {
      if (report.assignedStaffId && report.status !== 'Resolved') {
        counts.set(report.assignedStaffId, (counts.get(report.assignedStaffId) ?? 0) + 1);
      }
    }
    return counts;
  }, [reports]);

  const filteredStaff = useMemo(() => {
    const bySearch = filterAdminStaff(staff, search);
    if (teamFilter === 'ALL') return bySearch;
    return bySearch.filter((member) => member.team === teamFilter);
  }, [staff, search, teamFilter]);

  const openEditTeam = (member: AdminStaffMember) => {
    setEditingMember(member);
    setSelectedTeam(member.team);
  };

  const handleSaveTeam = () => {
    if (!editingMember || !selectedTeam) return;
    updateStaffTeam(editingMember.id, selectedTeam);
    showToast(`Moved ${editingMember.fullName} to ${selectedTeam}.`);
    setEditingMember(null);
  };

  const handleConfirmToggleActive = () => {
    if (!statusTarget) return;
    const nextActive = statusTarget.active === false;
    setStaffActive(statusTarget.id, nextActive);
    showToast(
      nextActive
        ? `${statusTarget.fullName} reactivated.`
        : `${statusTarget.fullName} marked inactive.`,
      nextActive ? 'success' : 'info'
    );
    setStatusTarget(null);
  };

  return (
    <AdminShell title="Staff">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900">Staff</h1>
            <p className="mt-1 text-[15px] text-slate-600">
              Find maintenance staff, review open workloads, and manage team assignments.
            </p>
          </div>
          <Link
            to="/admin/staff/new"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1749cc] sm:w-auto"
          >
            Add staff
          </Link>
        </div>

        {/* Search & team filter */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-[340px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff… (press /)"
              aria-label="Search staff"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="relative sm:w-[220px]">
            <select
              aria-label="Filter by team"
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-8 text-[14px] text-slate-800 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">All teams</option>
              {STAFF_TEAMS.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>

        <p className="mt-4 text-[13px] text-slate-500">
          {filteredStaff.length} {filteredStaff.length === 1 ? 'staff member' : 'staff members'}
          {!isLiveBackend ? ' · Sample data' : ''}
        </p>

        {filteredStaff.length === 0 ? (
          <div className="mt-3 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="text-[16px] font-semibold text-slate-900">No staff members found</h2>
            <p className="mt-1 text-[14px] text-slate-600">
              Try a different name, work email, or team filter.
            </p>
          </div>
        ) : (
          <>
            {/* Tablet & Desktop Table */}
            <div className="mt-3 hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[12px] font-semibold text-slate-600">
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Work email</th>
                    <th className="px-5 py-3">Team</th>
                    <th className="px-5 py-3">Open jobs</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[14px]">
                  {filteredStaff.map((member) => {
                    const isActive = member.active !== false;
                    const openCount = openJobsByStaff.get(member.id) ?? 0;
                    return (
                      <tr key={member.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                          {member.fullName}
                        </td>
                        <td className="px-5 py-4 text-slate-700 whitespace-nowrap">
                          {member.email}
                        </td>
                        <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                          {member.team}
                        </td>
                        <td className="px-5 py-4 text-slate-800 whitespace-nowrap">
                          <span className="font-semibold">{openCount}</span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${
                              isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditTeam(member)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit team</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setStatusTarget(member)}
                              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-[12px] font-medium ${
                                isActive
                                  ? 'border-red-200 bg-white text-red-700 hover:bg-red-50'
                                  : 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              <Power className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isActive ? 'Deactivate' : 'Reactivate'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="mt-3 space-y-3 md:hidden">
              {filteredStaff.map((member) => {
                const isActive = member.active !== false;
                const openCount = openJobsByStaff.get(member.id) ?? 0;
                return (
                  <div
                    key={member.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[16px] font-semibold text-slate-900">
                        {member.fullName}
                      </h2>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="mt-1 break-all text-[14px] text-slate-700">{member.email}</p>
                    <p className="mt-2 text-[13px] text-slate-500">
                      {member.team} · {openCount} open {openCount === 1 ? 'job' : 'jobs'}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditTeam(member)}
                        className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit team</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatusTarget(member)}
                        className={`flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border text-[12px] font-medium ${
                          isActive
                            ? 'border-red-200 bg-white text-red-700 hover:bg-red-50'
                            : 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isActive ? 'Deactivate' : 'Reactivate'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Edit Team Modal */}
      <AnimatePresence>
        {editingMember && (
          <motion.div
            {...BACKDROP_MOTION}
            role="dialog"
            aria-modal="true"
            aria-label={`Edit team for ${editingMember.fullName}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
            onClick={() => setEditingMember(null)}
          >
            <motion.div
              {...MODAL_MOTION}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[18px] font-bold text-slate-900">Edit team</h2>
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  aria-label="Close edit team dialog"
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1 text-[13px] text-slate-600">
                Update team assignment for <span className="font-semibold">{editingMember.fullName}</span>.
              </p>
              <div className="mt-4">
                <label
                  htmlFor="edit-staff-team"
                  className="mb-1.5 block text-[13px] font-medium text-slate-800"
                >
                  Team
                </label>
                <select
                  id="edit-staff-team"
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[14px] text-slate-900 focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {STAFF_TEAMS.map((team) => (
                    <option key={team} value={team}>
                      {team}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTeam}
                  className="h-9 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc]"
                >
                  Save team
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Deactivate / Reactivate Confirmation Modal */}
      <AnimatePresence>
        {statusTarget && (
          <motion.div
            {...BACKDROP_MOTION}
            role="dialog"
            aria-modal="true"
            aria-label="Confirm staff status change"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
            onClick={() => setStatusTarget(null)}
          >
            <motion.div
              {...MODAL_MOTION}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
              <h2 className="text-[18px] font-bold text-slate-900">
                {statusTarget.active === false ? 'Reactivate' : 'Deactivate'}{' '}
                {statusTarget.fullName}?
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                {statusTarget.active === false
                  ? 'This staff member will be marked active again for future assignments.'
                  : 'This staff member will be marked inactive in the directory. Existing audit records stay intact.'}
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStatusTarget(null)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmToggleActive}
                  className={`h-9 rounded-lg px-4 text-[13px] font-medium text-white ${
                    statusTarget.active === false
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {statusTarget.active === false ? 'Reactivate' : 'Deactivate'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}

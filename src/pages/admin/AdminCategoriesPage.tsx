import { useState, type FormEvent } from 'react';
import { Building2, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { useAdmin } from '../../context/AdminContext';
import type { AdminCategoryItem, AdminDepartmentItem } from '../../types/admin';

type TabKey = 'categories' | 'departments';

export function AdminCategoriesPage() {
  const {
    categories,
    departments,
    createCategory,
    updateCategory,
    deleteCategory,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  } = useAdmin();

  const [tab, setTab] = useState<TabKey>('categories');
  const [toast, setToast] = useState<string | null>(null);

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<AdminCategoryItem | null>(null);
  const [catName, setCatName] = useState('');
  const [catDeptId, setCatDeptId] = useState(departments[0]?.id ?? '');
  const [catError, setCatError] = useState<string | null>(null);

  // Department modal state
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<AdminDepartmentItem | null>(null);
  const [deptName, setDeptName] = useState('');
  const [deptLead, setDeptLead] = useState('');
  const [deptEmail, setDeptEmail] = useState('');
  const [deptError, setDeptError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'category'; item: AdminCategoryItem }
    | { kind: 'department'; item: AdminDepartmentItem }
    | null
  >(null);

  const openAddCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatDeptId(departments[0]?.id ?? '');
    setCatError(null);
    setCatModalOpen(true);
  };

  const openEditCategory = (item: AdminCategoryItem) => {
    setEditingCat(item);
    setCatName(item.name);
    setCatDeptId(item.departmentId);
    setCatError(null);
    setCatModalOpen(true);
  };

  const handleSaveCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!catName.trim()) {
      setCatError('Enter a category name.');
      return;
    }
    if (!catDeptId) {
      setCatError('Choose a mapped department.');
      return;
    }
    if (editingCat) {
      updateCategory(editingCat.id, { name: catName.trim(), departmentId: catDeptId });
      setToast(`Updated category "${catName.trim()}".`);
    } else {
      createCategory(catName.trim(), catDeptId);
      setToast(`Added category "${catName.trim()}".`);
    }
    setCatModalOpen(false);
  };

  const openAddDepartment = () => {
    setEditingDept(null);
    setDeptName('');
    setDeptLead('');
    setDeptEmail('');
    setDeptError(null);
    setDeptModalOpen(true);
  };

  const openEditDepartment = (item: AdminDepartmentItem) => {
    setEditingDept(item);
    setDeptName(item.name);
    setDeptLead(item.leadName);
    setDeptEmail(item.contactEmail);
    setDeptError(null);
    setDeptModalOpen(true);
  };

  const handleSaveDepartment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!deptName.trim() || !deptLead.trim() || !deptEmail.trim()) {
      setDeptError('Department name, lead name, and contact email are required.');
      return;
    }
    if (editingDept) {
      updateDepartment(editingDept.id, {
        name: deptName.trim(),
        leadName: deptLead.trim(),
        contactEmail: deptEmail.trim().toLowerCase(),
      });
      setToast(`Updated department "${deptName.trim()}".`);
    } else {
      createDepartment({
        name: deptName.trim(),
        leadName: deptLead.trim(),
        contactEmail: deptEmail.trim().toLowerCase(),
      });
      setToast(`Added department "${deptName.trim()}".`);
    }
    setDeptModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'category') {
      deleteCategory(deleteTarget.item.id);
      setToast(`Deleted category "${deleteTarget.item.name}".`);
    } else {
      deleteDepartment(deleteTarget.item.id);
      setToast(`Deleted department "${deleteTarget.item.name}".`);
    }
    setDeleteTarget(null);
  };

  const getDeptName = (deptId: string) =>
    departments.find((d) => d.id === deptId)?.name ?? 'Unassigned';

  return (
    <AdminShell title="Categories">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-slate-900">
              Categories &amp; departments
            </h1>
            <p className="mt-1 text-[15px] text-slate-600">
              Configure maintenance categories and the campus teams responsible for each one.
            </p>
          </div>
          {tab === 'categories' ? (
            <button
              type="button"
              onClick={openAddCategory}
              className="inline-flex h-10 items-center gap-1.5 self-start rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white hover:bg-[#1749cc]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add category</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openAddDepartment}
              className="inline-flex h-10 items-center gap-1.5 self-start rounded-lg bg-[#1d5cf6] px-4 text-[14px] font-medium text-white hover:bg-[#1749cc]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add department</span>
            </button>
          )}
        </div>

        <p className="mt-2 text-[12px] text-slate-500">
          Changes persist locally in review mode until backend category/department endpoints are
          connected.
        </p>

        {toast && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] font-medium text-emerald-800"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="mt-5 flex gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[14px] font-medium transition-colors ${
              tab === 'categories'
                ? 'border-[#1d5cf6] text-[#113569]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Tag className="h-4 w-4" aria-hidden="true" />
            <span>Categories ({categories.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('departments')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[14px] font-medium transition-colors ${
              tab === 'departments'
                ? 'border-[#1d5cf6] text-[#113569]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>Departments ({departments.length})</span>
          </button>
        </div>

        {tab === 'categories' ? (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[14px]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{cat.name}</td>
                    <td className="px-4 py-3.5 text-slate-700">{getDeptName(cat.departmentId)}</td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => updateCategory(cat.id, { active: !cat.active })}
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold transition-colors ${
                          cat.active
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {cat.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditCategory(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ kind: 'category', item: cat })}
                          aria-label={`Delete ${cat.name}`}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => {
              const mappedCount = categories.filter((c) => c.departmentId === dept.id).length;
              return (
                <article
                  key={dept.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[16px] font-bold text-slate-900">{dept.name}</h2>
                      <p className="mt-1 text-[13px] text-slate-600">Lead: {dept.leadName}</p>
                      <p className="mt-0.5 text-[13px] text-slate-500">{dept.contactEmail}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditDepartment(dept)}
                        aria-label={`Edit ${dept.name}`}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ kind: 'department', item: dept })}
                        aria-label={`Delete ${dept.name}`}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-4 border-t border-slate-100 pt-3 text-[12px] font-medium text-slate-500">
                    {mappedCount} mapped {mappedCount === 1 ? 'category' : 'categories'}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Modal */}
      {catModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingCat ? 'Edit category' : 'Add category'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setCatModalOpen(false)}
        >
          <form
            onSubmit={handleSaveCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-[18px] font-bold text-slate-900">
              {editingCat ? 'Edit category' : 'Add category'}
            </h2>
            {catError && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800">
                {catError}
              </p>
            )}
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="cat-name" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Category name
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Network & Wi-Fi"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-[14px] focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                />
              </div>
              <div>
                <label htmlFor="cat-dept" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Mapped department
                </label>
                <select
                  id="cat-dept"
                  value={catDeptId}
                  onChange={(e) => setCatDeptId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[14px] focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc]"
              >
                Save category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Department Modal */}
      {deptModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingDept ? 'Edit department' : 'Add department'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setDeptModalOpen(false)}
        >
          <form
            onSubmit={handleSaveDepartment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-[18px] font-bold text-slate-900">
              {editingDept ? 'Edit department' : 'Add department'}
            </h2>
            {deptError && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-800">
                {deptError}
              </p>
            )}
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="dept-name" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Department name
                </label>
                <input
                  id="dept-name"
                  type="text"
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. Groundskeeping"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-[14px] focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                />
              </div>
              <div>
                <label htmlFor="dept-lead" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Department lead
                </label>
                <input
                  id="dept-lead"
                  type="text"
                  value={deptLead}
                  onChange={(e) => setDeptLead(e.target.value)}
                  placeholder="Full name"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-[14px] focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                />
              </div>
              <div>
                <label htmlFor="dept-email" className="mb-1 block text-[13px] font-medium text-slate-800">
                  Contact email
                </label>
                <input
                  id="dept-email"
                  type="email"
                  value={deptEmail}
                  onChange={(e) => setDeptEmail(e.target.value)}
                  placeholder="team@campus.example"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-[14px] focus:border-[#1d5cf6] focus:outline-none focus:ring-2 focus:ring-[#1d5cf6]/20"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc]"
              >
                Save department
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-[18px] font-bold text-slate-900">
              Delete {deleteTarget.kind} &ldquo;{deleteTarget.item.name}&rdquo;?
            </h2>
            <p className="mt-2 text-[14px] text-slate-600">
              This will remove it from your local review configuration immediately.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="h-10 rounded-lg bg-red-600 px-4 text-[13px] font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

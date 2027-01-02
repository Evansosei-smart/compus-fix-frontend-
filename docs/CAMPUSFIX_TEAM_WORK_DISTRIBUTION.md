# CampusFix — Five-Member Team Work Distribution & GitHub Workflow

## 1. Repository Audit
- **Frontend (`C:\Users\ceobb\Desktop\compus-fix-frontend`):** Base branch `main` (clean except untracked `package-lock.json`).
- **Backend (`C:\Users\ceobb\dcit323-project-g72-backend`):** Base branch `feat/backend-foundation-evans` (clean working tree).

---

## 2. Proposed Branch-Name Table
*(Replace `<member-name>` with each member's confirmed first name in lowercase)*

| Member | Feature Area | Proposed Frontend Branch | Proposed Backend Branch |
| --- | --- | --- | --- |
| **Member 1** | Authentication & User Profiles | `feat/auth-profiles-<member-1>` | `feat/auth-profiles-<member-1>` |
| **Member 2** | Student Report Management | `feat/student-reports-<member-2>` | `feat/student-reports-<member-2>` |
| **Member 3** | Staff & Work Order Management | `feat/staff-workorders-<member-3>` | `feat/staff-workorders-<member-3>` |
| **Member 4** | Administration | `feat/admin-management-<member-4>` | `feat/admin-management-<member-4>` |
| **Member 5** | Notifications & System Integration | `feat/notifications-integration-<member-5>` | `feat/notifications-integration-<member-5>` |

---

## 3. Five-Member File & Folder Ownership

### Member 1 — Authentication & User Profiles
- **Frontend:** `src/pages/auth/*`, `src/pages/student/ProfilePage.tsx`, `src/pages/staff/StaffProfilePage.tsx`, `src/routes/ProtectedRoute.tsx`, `src/context/AuthContext.tsx`, `src/components/layout/AuthSplitLayout.tsx`, `src/components/common/authFormStyles.ts`
- **Backend:** `src/routes/auth.routes.ts`, `src/controllers/auth.controller.ts`, `src/models/user.model.ts`, `src/middleware/auth.middleware.ts`, `src/middleware/rate-limit.ts`

### Member 2 — Student Report Management
- **Frontend:** `src/pages/student/MyReportsPage.tsx`, `src/pages/student/NearbyPage.tsx`, `src/pages/student/NearbyDetailPage.tsx`, `src/pages/student/ReportDetailPage.tsx`, `src/pages/student/ReportFlowPage.tsx`, `src/pages/student/ReportSubmittedPage.tsx`, `src/components/reports/*`, `src/context/ReportsContext.tsx`
- **Backend:** `src/models/report.model.ts`, `src/models/attachment.model.ts`, `src/routes/report.routes.ts`, `src/controllers/report.controller.ts`, `src/controllers/report-extras.controller.ts`

### Member 3 — Staff & Work Order Management
- **Frontend:** `src/pages/staff/*`, `src/components/staff/*`, `src/components/layout/StaffShell.tsx`, `src/context/StaffContext.tsx`, `src/types/staff.ts`
- **Backend:** `src/routes/staff.routes.ts`, staff-related work-order status/progress logic in `src/controllers/report.controller.ts` (coordinate with Member 2)

### Member 4 — Administration
- **Frontend:** `src/pages/admin/*`, `src/components/admin/*`, `src/components/layout/AdminShell.tsx`, `src/context/AdminContext.tsx`, `src/types/admin.ts`
- **Backend:** `src/routes/department.routes.ts`, `src/controllers/department.controller.ts`, `src/models/department.model.ts`, `src/routes/category.routes.ts`, `src/models/category.model.ts`

### Member 5 — Notifications & System Integration
- **Frontend:** `src/context/NotificationsContext.tsx`, `src/components/common/NotificationBell.tsx`, `src/context/ToastContext.tsx`, `src/services/api.ts`, `src/utils/*`
- **Backend:** `src/app.ts`, `src/routes/health.routes.ts`, `src/middleware/error-handler.ts`, `src/middleware/not-found.ts`, `src/config/env.ts`, `src/config/database.ts`

---

## 4. Shared Files & Merge-Conflict Prevention
The following files must **not** be edited independently without coordinating in the group chat first:
- `package.json` & `package-lock.json`
- Frontend: `src/App.tsx`, `src/types/campusfix.ts`, `src/services/api.ts`
- Backend: `src/app.ts`, `src/models/report.model.ts`

---

## 5. GitHub Collaboration Workflow (DCIT323)
1. Clone the repository and fetch latest branches: `git fetch --all`
2. Check out your assigned branch: `git checkout feat/<feature>-<member-name>`
3. Work only within your assigned files.
4. Make meaningful commits (at least 3 commits in each repo, 8+ total across both repos).
5. Push your branch: `git push -u origin feat/<feature>-<member-name>`
6. Open a Pull Request into the base branch (`main` for frontend, `feat/backend-foundation-evans` for backend) — at least 2 PRs per member.
7. Request a teammate to review and merge (never merge your own PR).

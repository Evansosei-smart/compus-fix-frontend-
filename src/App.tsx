import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { AdminProvider } from './context/AdminContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { ReportsProvider } from './context/ReportsContext';
import { StaffProvider } from './context/StaffContext';
import { ToastProvider } from './context/ToastContext';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminCreateStaffPage } from './pages/admin/AdminCreateStaffPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminStaffPage } from './pages/admin/AdminStaffPage';
import { CampusFixAdPage } from './pages/auth/CampusFixAdPage';
import { ChangePasswordPage } from './pages/auth/ChangePasswordPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LandingPage } from './pages/auth/LandingPage';
import { LegalPage } from './pages/auth/LegalPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { SignInPage } from './pages/auth/SignInPage';
import { StaffAssignedPage } from './pages/staff/StaffAssignedPage';
import { StaffHistoryPage } from './pages/staff/StaffHistoryPage';
import { StaffJobDetailPage } from './pages/staff/StaffJobDetailPage';
import { StaffProfilePage } from './pages/staff/StaffProfilePage';
import { MyReportsPage } from './pages/student/MyReportsPage';
import { NearbyDetailPage } from './pages/student/NearbyDetailPage';
import { NearbyPage } from './pages/student/NearbyPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { ReportDetailPage } from './pages/student/ReportDetailPage';
import { ReportFlowPage } from './pages/student/ReportFlowPage';
import { ReportSubmittedPage } from './pages/student/ReportSubmittedPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationsProvider>
            <ReportsProvider>
              <StaffProvider>
                <AdminProvider>
                  <OfflineIndicator />
                  <Routes>
                  {/* Stage A: Student Enter */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/privacy" element={<LegalPage type="privacy" />} />
                  <Route path="/terms" element={<LegalPage type="terms" />} />
                  <Route path="/ad" element={<CampusFixAdPage />} />
                  <Route path="/signin" element={<SignInPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route
                    path="/change-password"
                    element={
                      <ProtectedRoute>
                        <ChangePasswordPage />
                      </ProtectedRoute>
                    }
                  />

                {/* Stage F: Public Nearby & Me too */}
                <Route path="/nearby" element={<NearbyPage />} />
                <Route path="/nearby/:id" element={<NearbyDetailPage />} />

                {/* Protected Student Experience routes */}
                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <MyReportsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reports/:id"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <ReportDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reports/:id/submitted"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <ReportSubmittedPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/report"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <ReportFlowPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={['student']}>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Maintenance Staff Experience */}
                <Route path="/staff/signin" element={<Navigate to="/signin" replace />} />
                <Route
                  path="/staff"
                  element={<Navigate to="/staff/assigned" replace />}
                />
                <Route
                  path="/staff/assigned"
                  element={
                    <ProtectedRoute allowedRoles={['staff']}>
                      <StaffAssignedPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/staff/jobs/:id"
                  element={
                    <ProtectedRoute allowedRoles={['staff']}>
                      <StaffJobDetailPage mode="assigned" />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/staff/history"
                  element={
                    <ProtectedRoute allowedRoles={['staff']}>
                      <StaffHistoryPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/staff/history/:id"
                  element={
                    <ProtectedRoute allowedRoles={['staff']}>
                      <StaffJobDetailPage mode="history" />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/staff/profile"
                  element={
                    <ProtectedRoute allowedRoles={['staff']}>
                      <StaffProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Administrator Experience */}
                <Route path="/admin/signin" element={<Navigate to="/signin" replace />} />
                <Route
                  path="/admin"
                  element={<Navigate to="/admin/overview" replace />}
                />
                <Route
                  path="/admin/overview"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminOverviewPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminReportsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminCategoriesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/staff"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminStaffPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/staff/new"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminCreateStaffPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/settings"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminSettingsPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
                </AdminProvider>
              </StaffProvider>
            </ReportsProvider>
          </NotificationsProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
    </MotionConfig>
  );
}

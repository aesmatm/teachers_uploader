import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import UnifiedLoginPage from './pages/UnifiedLoginPage';
import DashboardScreen from './pages/DashboardScreen';
import ProfileScreen from './pages/ProfileScreen';
import UploadScreen from './pages/UploadScreen';
import MyFilesScreen from './pages/MyFilesScreen';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import RolesPage from './pages/admin/RolesPage';
import PermissionsPage from './pages/admin/PermissionsPage';
import TeachersPage from './pages/admin/TeachersPage';
import TeacherAssignmentsPage from './pages/admin/TeacherAssignmentsPage';
import FilesPage from './pages/admin/FilesPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import ClassroomsPage from './pages/admin/ClassroomsPage';
import './i18n/config';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <HashRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Routes>
            {/* Unified Login */}
            <Route path="/login" element={<UnifiedLoginPage />} />
            <Route path="/admin/login" element={<UnifiedLoginPage />} />

            {/* Teacher Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <UploadScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-files"
              element={
                <ProtectedRoute>
                  <MyFilesScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/files"
              element={
                <ProtectedRoute>
                  <MyFilesScreen />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Admin Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboardPage />} />
                      <Route path="users" element={<AdminUsersPage />} />
                      <Route path="roles" element={<RolesPage />} />
                      <Route path="permissions" element={<PermissionsPage />} />
                      <Route path="teachers" element={<TeachersPage />} />
                      <Route path="teacher-assignments" element={<TeacherAssignmentsPage />} />
                      <Route path="files" element={<FilesPage />} />
                      <Route path="audit-logs" element={<AuditLogsPage />} />
                      <Route path="classrooms" element={<ClassroomsPage />} />
                      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                  </AdminLayout>
                </ProtectedAdminRoute>
              }
            />
          </Routes>
        </HashRouter>
      </AdminAuthProvider>
    </AuthProvider>
  );
}

export default App;

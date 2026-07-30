import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RequireRole } from './RequireRole';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../components/layout/AppShell';

// Auth pages
import { Login } from '../pages/auth/Login';
import { Signup } from '../pages/auth/Signup';

// Feature pages
import { Home } from '../pages/Home';
import { ReportIssue } from '../pages/ReportIssue';
import { MyReports } from '../pages/MyReports';
import { CommunityFeed } from '../pages/CommunityFeed';
import { ReportDetail } from '../pages/ReportDetail';
import { Notifications } from '../pages/Notifications';
import { Profile } from '../pages/Profile';
import { Dashboard } from '../pages/admin/Dashboard';
import { Reports } from '../pages/admin/Reports';
import { ReportDetailAdmin } from '../pages/admin/ReportDetailAdmin';
import { AdminProfile } from '../pages/admin/Profile';
import { Analytics } from '../pages/admin/Analytics';

const ProtectedWithShell = ({ children }) => (
  <ProtectedRoute>
    <AppShell>{children}</AppShell>
  </ProtectedRoute>
);

const RoleWithShell = ({ role, children }) => (
  <RequireRole role={role}><AppShell>{children}</AppShell></RequireRole>
);

export const AppRouter = () => {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected routes */}
      <Route
        path="/home"
        element={
          <RoleWithShell role="resident">
            <Home />
          </RoleWithShell>
        }
      />
      <Route
        path="/report"
        element={
          <RoleWithShell role="resident">
            <ReportIssue />
          </RoleWithShell>
        }
      />
      <Route
        path="/report/:id"
        element={
          <RoleWithShell role="resident">
            <ReportDetail />
          </RoleWithShell>
        }
      />
      <Route
        path="/my-reports"
        element={
          <RoleWithShell role="resident">
            <MyReports />
          </RoleWithShell>
        }
      />
      <Route
        path="/feed"
        element={
          <RoleWithShell role="resident">
            <CommunityFeed />
          </RoleWithShell>
        }
      />
      <Route
        path="/notifications"
        element={
          <RoleWithShell role="resident">
            <Notifications />
          </RoleWithShell>
        }
      />
      <Route
        path="/profile"
        element={
          <RoleWithShell role="resident">
            <Profile />
          </RoleWithShell>
        }
      />

      <Route path="/admin" element={<RoleWithShell role="authority"><Dashboard /></RoleWithShell>} />
      <Route path="/admin/reports" element={<RoleWithShell role="authority"><Reports /></RoleWithShell>} />
      <Route path="/admin/reports/:id" element={<RoleWithShell role="authority"><ReportDetailAdmin /></RoleWithShell>} />
      <Route path="/admin/analytics" element={<RoleWithShell role="authority"><Analytics /></RoleWithShell>} />
      <Route path="/admin/profile" element={<RoleWithShell role="authority"><AdminProfile /></RoleWithShell>} />

      {/* Default redirect */}
      <Route path="/" element={<ProtectedRoute><RoleRedirect /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const RoleRedirect = () => {
  const { profile } = useAuth();
  return <Navigate to={profile?.role === 'authority' ? '/admin' : '/home'} replace />;
};

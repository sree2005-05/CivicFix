import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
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

const ProtectedWithShell = ({ children }) => (
  <ProtectedRoute>
    <AppShell>{children}</AppShell>
  </ProtectedRoute>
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
          <ProtectedWithShell>
            <Home />
          </ProtectedWithShell>
        }
      />
      <Route
        path="/report"
        element={
          <ProtectedWithShell>
            <ReportIssue />
          </ProtectedWithShell>
        }
      />
      <Route
        path="/report/:id"
        element={
          <ProtectedWithShell>
            <ReportDetail />
          </ProtectedWithShell>
        }
      />
      <Route
        path="/my-reports"
        element={
          <ProtectedWithShell>
            <MyReports />
          </ProtectedWithShell>
        }
      />
      <Route
        path="/feed"
        element={
          <ProtectedWithShell>
            <CommunityFeed />
          </ProtectedWithShell>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedWithShell>
            <Notifications />
          </ProtectedWithShell>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedWithShell>
            <Profile />
          </ProtectedWithShell>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
};

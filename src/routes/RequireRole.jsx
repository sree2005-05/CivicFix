import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const RequireRole = ({ role, children }) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="min-h-screen bg-slate-950" />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  const userRole = profile?.role || 'resident';
  if (userRole !== role) {
    return <Navigate to={userRole === 'authority' ? '/admin' : '/home'} replace />;
  }
  return children;
};

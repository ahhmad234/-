import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../state/auth.jsx';

export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/tickets" replace />;
  return children;
}

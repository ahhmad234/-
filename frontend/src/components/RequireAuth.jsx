import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../state/auth.jsx';

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

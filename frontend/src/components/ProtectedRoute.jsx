import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loading } from './State';

export default function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <div className="p-6"><Loading /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

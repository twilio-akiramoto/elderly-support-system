import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute() {
  const { user, tokens } = useSelector(state => state.auth);
  const location = useLocation();

  // Not logged in
  if (!tokens?.accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but phone not verified (except on verify page)
  if (!user?.phoneVerified && location.pathname !== '/verify-phone') {
    return <Navigate to="/verify-phone" replace />;
  }

  // Phone verified but SMS not opted in (except on opt-in page)
  if (user?.phoneVerified && !user?.smsOptIn && location.pathname !== '/opt-in') {
    return <Navigate to="/opt-in" replace />;
  }

  // All checks passed, render child routes
  return <Outlet />;
}

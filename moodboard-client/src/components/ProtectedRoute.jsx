import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute() {
  const { isAuthenticated } = useAuth(); // Get our auth status

  if (isAuthenticated) {
    // If logged in, show the page they asked for
    return <Outlet />; 
  } else {
    // If not logged in, redirect them to the /login page
    return <Navigate to="/login" replace />;
  }
}

export default ProtectedRoute;
import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { FetchDataFromBackend } from '../../context/BackendUserContext';
import { AuthUser } from '../../context/AuthuserContext';

const AdminRoute = ({ children }) => {
  const { userData } = useContext(FetchDataFromBackend);
  const { authusers, loading } = useContext(AuthUser);

  // Show loading if auth is loading, OR if user is signed in but we haven't fetched their role yet
  if (loading || (authusers && !userData)) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">Loading...</div>;
  }

  // Allow access if userData.role is 'admin' or 'owner'
  if (userData && (userData.role === 'admin' || userData.role === 'owner')) {
    return children ? children : <Outlet />;
  }

  // Redirect to home if not authorized
  return <Navigate to="/" replace />;
};

export default AdminRoute;

import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ROLES } from '../constants/roles';

const ProtectedRoute = ({ children, roles = [] }) => {
  const { currentUser } = useContext(AuthContext);
  const location = useLocation();

  console.log('ProtectedRoute check — currentUser:', currentUser, '| required roles:', roles);

  if (!currentUser) {
    console.log('→ No user, redirecting to /auth');
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (roles.length > 0 && !roles.includes(currentUser.role)) {
    console.log('→ Role mismatch. User role:', currentUser.role, '| needed:', roles);
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('AUTH_TOKEN');
    const user = JSON.parse(localStorage.getItem('CURRENT_USER') || 'null');

    // Not logged in → go to auth
    if (!token || !user) {
        return <Navigate to="/auth" replace />;
    }

    // Logged in but wrong role → go to home
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
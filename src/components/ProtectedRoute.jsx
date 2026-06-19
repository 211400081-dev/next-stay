import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useAuth();

    // If no user is logged in, redirect to auth page
    if (!user) {
        return <Navigate to="/auth" replace />;
    }

    // If allowedRoles is specified, check if user has the required role
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard based on user's actual role
        switch (user.role) {
            case 'admin':
                return <Navigate to="/admin" replace />;
            case 'reception':
                return <Navigate to="/receptionist" replace />;
            case 'housekeeping':
                return <Navigate to="/housekeeping" replace />;
            case 'guest':
            default:
                return <Navigate to="/" replace />;
        }
    }

    // User is authenticated and has the right role
    return children;
};

export default ProtectedRoute;

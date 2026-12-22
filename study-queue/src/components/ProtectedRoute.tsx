import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute() {
    const { isAuthenticated } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        // Save the page the user tried to visit so LoginPage can send them back
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // Renders whichever child <Route> matched inside App.tsx
    return <Outlet />;
}
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../stores/authStore";

export default function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

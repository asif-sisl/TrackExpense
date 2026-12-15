import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

const ProtectedRoute = () => {
  const { isAuthenticated, loading, sessionError } = useAuth();

  const location = useLocation();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (sessionError) {
    return (
      <div
        className="flex min-h-screen flex-col
        items-center justify-center gap-4 p-6"
      >
        <p className="text-red-600">{sessionError}</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-primary-600
            px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

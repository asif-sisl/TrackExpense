import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NotFound = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div
      className="flex min-h-screen flex-col
      items-center justify-center p-6 text-center"
    >
      <h1
        className="text-7xl font-bold
        text-primary-600"
      >
        404
      </h1>

      <h2 className="mt-4 text-2xl font-semibold">Page not found</h2>

      <p className="mt-2 text-slate-500">
        The page you are looking for does not exist.
      </p>

      <Link
        to={isAuthenticated ? "/dashboard" : "/login"}
        className="mt-6 rounded-lg bg-primary-600
          px-5 py-3 text-sm font-medium text-white"
      >
        Go back home
      </Link>
    </div>
  );
};

export default NotFound;

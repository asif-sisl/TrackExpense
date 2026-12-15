import { useState } from "react";

import { Link, useNavigate, useLocation } from "react-router-dom";

import { Eye, EyeOff, LoaderCircle, AlertCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(formData);

      const from = location.state?.from?.pathname || "/dashboard";

      navigate(from, { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2
        className="text-3xl font-bold
        tracking-tight text-slate-900"
      >
        Welcome back
      </h2>

      <p className="mt-2 text-slate-500">Sign in to manage your expenses.</p>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2
            rounded-lg border border-red-200
            bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm
              font-medium text-slate-700"
          >
            Email address
          </label>

          <input
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            className="w-full rounded-lg border
              border-slate-300 px-4 py-3
              outline-none transition
              focus:border-primary-500
              focus:ring-2 focus:ring-primary-100"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm
              font-medium text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border
                border-slate-300 px-4 py-3 pr-12
                outline-none transition
                focus:border-primary-500
                focus:ring-2 focus:ring-primary-100"
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-4
                flex items-center text-slate-400
                hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center
            justify-center gap-2 rounded-lg
            bg-primary-600 px-4 py-3
            font-medium text-white transition
            hover:bg-primary-700
            disabled:opacity-60"
        >
          {submitting && <LoaderCircle size={18} className="animate-spin" />}

          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p
        className="mt-6 text-center text-sm
        text-slate-500"
      >
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-primary-600
            hover:text-primary-700"
        >
          Create account
        </Link>
      </p>
    </div>
  );
};

export default Login;

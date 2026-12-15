import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Eye, EyeOff, LoaderCircle, AlertCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to register. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = `w-full rounded-lg border
    border-slate-300 px-4 py-3 outline-none
    transition focus:border-primary-500
    focus:ring-2 focus:ring-primary-100`;

  const labelClass = `mb-2 block text-sm
    font-medium text-slate-700`;

  return (
    <div>
      <h2
        className="text-3xl font-bold
        tracking-tight text-slate-900"
      >
        Create your account
      </h2>

      <p className="mt-2 text-slate-500">
        Start organizing your expenses today.
      </p>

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
          <label htmlFor="name" className={labelClass}>
            Full name
          </label>

          <input
            id="name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            autoComplete="name"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>

          <input
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={6}
              required
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-4
                flex items-center text-slate-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Must contain at least 6 characters.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm password
          </label>

          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
            autoComplete="new-password"
            required
            className={inputClass}
          />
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

          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p
        className="mt-6 text-center text-sm
        text-slate-500"
      >
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary-600
            hover:text-primary-700"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default Register;

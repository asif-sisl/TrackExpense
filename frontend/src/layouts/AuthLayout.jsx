import { Outlet } from "react-router-dom";

import { Wallet, CheckCircle2 } from "lucide-react";

const features = [
  "Unlimited nested categories",
  "Simple expense tracking",
  "Clear spending insights",
];

const AuthLayout = () => {
  return (
    <div
      className="min-h-screen bg-white
      lg:grid lg:grid-cols-2"
    >
      {/* Branding section */}
      <div
        className="relative hidden flex-col
        justify-between overflow-hidden
        bg-emerald-900 p-12 text-white lg:flex"
      >
        <div
          className="absolute -bottom-40
          -left-40 h-96 w-96 rounded-full
          bg-white/5"
        />

        <div
          className="absolute -right-24
          -top-24 h-72 w-72 rounded-full
          bg-white/5"
        />

        <div
          className="relative flex items-center
          gap-3"
        >
          <div className="rounded-xl bg-white/15 p-3">
            <Wallet size={26} />
          </div>

          <span className="text-xl font-semibold">Expense Tracker</span>
        </div>

        <div className="relative max-w-lg">
          <h1
            className="text-4xl font-bold
            leading-tight xl:text-5xl"
          >
            Take control of your spending.
          </h1>

          <p
            className="mt-5 text-lg
            leading-relaxed text-emerald-100"
          >
            Organize expenses, create custom categories and understand where
            your money goes.
          </p>

          <div className="mt-8 space-y-4">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <CheckCircle2 size={20} className="text-emerald-300" />

                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <p
          className="relative text-sm
          text-emerald-200"
        >
          Your finances, organized.
        </p>
      </div>

      {/* Authentication form */}
      <div
        className="flex min-h-screen
        items-center justify-center px-6 py-12"
      >
        <div className="w-full max-w-md">
          <div
            className="mb-10 flex items-center
            gap-3 lg:hidden"
          >
            <div
              className="rounded-xl
              bg-primary-600 p-3 text-white"
            >
              <Wallet size={24} />
            </div>

            <span className="text-xl font-bold">Expense Tracker</span>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

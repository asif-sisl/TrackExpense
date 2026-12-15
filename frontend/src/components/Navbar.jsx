import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/categories": "Categories",
  "/income": "Income",
  "/expenses": "Expenses",
};

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const location = useLocation();

  const title = pageTitles[location.pathname] || "Expense Tracker";

  return (
    <header
      className="sticky top-0 z-30 flex
      h-16 items-center justify-between
      border-b border-slate-200 bg-white
      px-4 sm:px-6 lg:px-8"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-lg p-2
            text-slate-600 hover:bg-slate-100
            lg:hidden"
        >
          <Menu size={22} />
        </button>

        <h2
          className="text-sm font-semibold
          text-slate-700"
        >
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <span
          className="hidden text-sm
          text-slate-500 sm:block"
        >
          Hello, {user?.name?.split(" ")[0]}
        </span>

        <div
          className="flex h-9 w-9
          items-center justify-center
          rounded-full bg-primary-100
          text-sm font-semibold text-primary-700"
        >
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

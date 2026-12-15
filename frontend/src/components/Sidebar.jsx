import { NavLink, useNavigate } from "react-router-dom";

import {
  Wallet,
  LayoutDashboard,
  FolderTree,
  ReceiptText,
  LogOut,
  X,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Categories",
    path: "/categories",
    icon: FolderTree,
  },
  {
    name: "Income",
    path: "/income",
    icon: TrendingUp,
  },
  {
    name: "Expenses",
    path: "/expenses",
    icon: TrendingDown,
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40
            bg-slate-900/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50
          flex w-64 flex-col border-r
          border-slate-200 bg-white
          transition-transform duration-200
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Application logo */}
        <div
          className="flex h-20 items-center
          gap-3 px-6"
        >
          <div
            className="rounded-xl
            bg-primary-600 p-2.5 text-white"
          >
            <Wallet size={24} />
          </div>

          <div className="flex-1">
            <h1 className="font-bold text-slate-900">Expense Tracker</h1>

            <p className="text-xs text-slate-500">Personal finance</p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-slate-500 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 space-y-1
          overflow-y-auto px-4 py-6"
        >
          <p
            className="mb-3 px-3 text-xs
            font-semibold uppercase
            tracking-wider text-slate-400"
          >
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3
                  rounded-lg px-3 py-3 text-sm
                  font-medium transition-colors
                  ${
                    isActive
                      ? "bg-primary-50 text-primary-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* User account */}
        <div
          className="border-t
          border-slate-200 p-4"
        >
          <div
            className="mb-4 flex
            items-center gap-3"
          >
            <div
              className="flex h-10 w-10
              shrink-0 items-center justify-center
              rounded-full bg-primary-100
              font-semibold text-primary-700"
            >
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm
                font-semibold text-slate-900"
              >
                {user?.name}
              </p>

              <p
                className="truncate text-xs
                text-slate-500"
              >
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center
              gap-3 rounded-lg px-3 py-2.5
              text-sm font-medium text-slate-600
              hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

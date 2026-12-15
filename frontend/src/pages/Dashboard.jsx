import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  RefreshCw,
  AlertCircle,
  Plus,
} from "lucide-react";

import { getIncomes } from "../api/incomeApi";
import { getExpenses } from "../api/expenseApi";
import { getCategories } from "../api/categoryApi";

import { useAuth } from "../context/AuthContext";

import { formatCurrency } from "../utils/formatters";

import {
  getDateRange,
  filterByDate,
  calculateSummary,
  getMonthlyCashFlow,
  calculateCategoryTotals,
  getCategoryDistribution,
  getRecentTransactions,
} from "../utils/dashboardUtils";

import Loader from "../components/Loader";

import SummaryCard from "../components/dashboard/SummaryCard";

import DashboardFilters from "../components/dashboard/DashboardFilters";

import CashFlowChart from "../components/dashboard/CashFlowChart";

import CategoryDistribution from "../components/dashboard/CategoryDistribution";

import CategoryBreakdown from "../components/dashboard/CategoryBreakdown";

import RecentTransactions from "../components/dashboard/RecentTransactions";

const Dashboard = () => {
  const { user } = useAuth();

  // Financial data
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [incomeCategories, setIncomeCategories] = useState([]);

  const [expenseCategories, setExpenseCategories] = useState([]);

  // Request state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Period filters
  const [period, setPeriod] = useState("all");

  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  // ==============================
  // FETCH DASHBOARD DATA
  // ==============================

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          incomeData,
          expenseData,
          incomeCategoryData,
          expenseCategoryData,
        ] = await Promise.all([
          getIncomes({}, controller.signal),
          getExpenses({}, controller.signal),
          getCategories("income"),
          getCategories("expense"),
        ]);

        if (!active) return;

        setIncomes(incomeData.incomes || []);

        setExpenses(expenseData.expenses || []);

        setIncomeCategories(incomeCategoryData.categories || []);

        setExpenseCategories(expenseCategoryData.categories || []);
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setError(
            error.response?.data?.message || "Unable to load dashboard data",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

  // ==============================
  // DATE RANGE
  // ==============================

  const dateRange = useMemo(
    () => getDateRange(period, customStart, customEnd),
    [period, customStart, customEnd],
  );

  const invalidDateRange = Boolean(
    dateRange.startDate &&
    dateRange.endDate &&
    dateRange.startDate > dateRange.endDate,
  );

  // ==============================
  // FILTER TRANSACTIONS
  // ==============================

  const filteredIncomes = useMemo(
    () => filterByDate(incomes, dateRange.startDate, dateRange.endDate),
    [incomes, dateRange],
  );

  const filteredExpenses = useMemo(
    () => filterByDate(expenses, dateRange.startDate, dateRange.endDate),
    [expenses, dateRange],
  );

  // ==============================
  // FINANCIAL SUMMARY
  // ==============================

  const summary = useMemo(
    () => calculateSummary(filteredIncomes, filteredExpenses),
    [filteredIncomes, filteredExpenses],
  );

  // ==============================
  // MONTHLY CASH FLOW
  // ==============================

  const monthlyCashFlow = useMemo(
    () => getMonthlyCashFlow(incomes, expenses, 6),
    [incomes, expenses],
  );

  // ==============================
  // CATEGORY ANALYTICS
  // ==============================

  const incomeCategoryTotals = useMemo(
    () => calculateCategoryTotals(incomeCategories, filteredIncomes),
    [incomeCategories, filteredIncomes],
  );

  const expenseCategoryTotals = useMemo(
    () => calculateCategoryTotals(expenseCategories, filteredExpenses),
    [expenseCategories, filteredExpenses],
  );

  const incomeDistribution = useMemo(
    () => getCategoryDistribution(incomeCategoryTotals),
    [incomeCategoryTotals],
  );

  const expenseDistribution = useMemo(
    () => getCategoryDistribution(expenseCategoryTotals),
    [expenseCategoryTotals],
  );

  // ==============================
  // RECENT TRANSACTIONS
  // ==============================

  const recentTransactions = useMemo(
    () => getRecentTransactions(filteredIncomes, filteredExpenses, 8),
    [filteredIncomes, filteredExpenses],
  );

  // ==============================
  // LOADING STATE
  // ==============================

  if (loading) {
    return <Loader message="Loading financial overview..." />;
  }

  // ==============================
  // ERROR STATE
  // ==============================

  if (error) {
    return (
      <div
        className="rounded-xl border border-red-200
        bg-red-50 p-8 text-center"
      >
        <AlertCircle size={36} className="mx-auto text-red-500" />

        <p className="mt-3 text-red-600">{error}</p>

        <button
          onClick={() => setRefreshKey((previous) => previous + 1)}
          className="mt-4 rounded-lg bg-red-600
            px-4 py-2 text-sm font-medium text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  // ==============================
  // DASHBOARD UI
  // ==============================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {user?.name?.split(" ")[0]}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Here is an overview of your finances.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setRefreshKey((previous) => previous + 1)}
            aria-label="Refresh dashboard"
            className="rounded-lg border border-slate-200
              bg-white p-2.5 hover:bg-slate-50"
          >
            <RefreshCw size={19} />
          </button>

          <Link
            to="/income"
            className="inline-flex items-center gap-2
              rounded-lg bg-emerald-600 px-4 py-2.5
              text-sm font-medium text-white
              hover:bg-emerald-700"
          >
            <Plus size={17} />
            Income
          </Link>

          <Link
            to="/expenses"
            className="inline-flex items-center gap-2
              rounded-lg border border-slate-200 bg-white
              px-4 py-2.5 text-sm font-medium
              text-slate-700 hover:bg-slate-50"
          >
            <Plus size={17} />
            Expense
          </Link>
        </div>
      </div>

      {/* Date filters */}
      <DashboardFilters
        period={period}
        onPeriodChange={setPeriod}
        startDate={customStart}
        endDate={customEnd}
        onStartDateChange={setCustomStart}
        onEndDateChange={setCustomEnd}
      />

      {!invalidDateRange && (
        <>
          {/* Financial summary cards */}
          <div
            className="grid grid-cols-1 gap-4
            sm:grid-cols-2 xl:grid-cols-4"
          >
            <SummaryCard
              title="Total income"
              value={formatCurrency(summary.totalIncome)}
              subtitle={`${summary.incomeCount} income records`}
              icon={TrendingUp}
              color="green"
            />

            <SummaryCard
              title="Total expenses"
              value={formatCurrency(summary.totalExpenses)}
              subtitle={`${summary.expenseCount} expense records`}
              icon={TrendingDown}
              color="red"
            />

            <SummaryCard
              title="Net balance"
              value={formatCurrency(summary.balance)}
              subtitle="Income minus expenses"
              icon={Wallet}
              color={summary.balance < 0 ? "red" : "blue"}
            />

            <SummaryCard
              title="Savings rate"
              value={
                summary.savingsRate === null
                  ? "—"
                  : `${summary.savingsRate.toFixed(2)}%`
              }
              subtitle={
                summary.savingsRate === null
                  ? "No income recorded"
                  : "Percentage of income remaining"
              }
              icon={PiggyBank}
              color={
                summary.savingsRate !== null && summary.savingsRate < 0
                  ? "red"
                  : "purple"
              }
            />
          </div>

          {/* Negative balance warning */}
          {summary.balance < 0 && (
            <div
              className="flex items-start gap-3
              rounded-xl border border-red-200
              bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={20} className="shrink-0" />

              <div>
                <p className="font-semibold">Expenses exceed income</p>

                <p className="mt-1">
                  Your recorded expenses exceed your income by{" "}
                  {formatCurrency(Math.abs(summary.balance))} during the
                  selected period.
                </p>
              </div>
            </div>
          )}

          {/* Empty dashboard */}
          {summary.transactionCount === 0 && (
            <div
              className="rounded-xl border
              border-slate-200 bg-white p-6 text-center"
            >
              <Wallet size={36} className="mx-auto text-slate-300" />

              <h2 className="mt-3 font-semibold">
                No transactions for this period
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Record income and expenses or select a different date range.
              </p>

              <Link
                to="/categories"
                className="mt-3 inline-block text-sm
                  font-medium text-emerald-600 hover:underline"
              >
                Manage categories
              </Link>
            </div>
          )}
        </>
      )}

      {/* Independent six-month chart */}
      <CashFlowChart data={monthlyCashFlow} />

      {!invalidDateRange && (
        <>
          {/* Category distribution charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <CategoryDistribution data={incomeDistribution} type="income" />

            <CategoryDistribution data={expenseDistribution} type="expense" />
          </div>

          {/* Nested category breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <CategoryBreakdown
              categories={incomeCategoryTotals}
              total={summary.totalIncome}
              type="income"
            />

            <CategoryBreakdown
              categories={expenseCategoryTotals}
              total={summary.totalExpenses}
              type="expense"
            />
          </div>

          {/* Recent income and expense records */}
          <RecentTransactions transactions={recentTransactions} />
        </>
      )}
    </div>
  );
};

export default Dashboard;

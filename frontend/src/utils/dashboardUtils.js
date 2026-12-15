import { getCategoryId, toInputDate, getTodayDate } from "./formatters";

import { buildCategoryTree } from "./categoryUtils";

// Convert API amounts in rupees into integer paise
const toPaise = (amount) => Math.round(Number(amount) * 100);

const toRupees = (amount) => amount / 100;

// ==============================
// DATE UTILITIES
// ==============================

const formatLocalDate = (date) => {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const getDateRange = (period, customStart = "", customEnd = "") => {
  const now = new Date();

  const year = now.getFullYear();
  const month = now.getMonth();

  switch (period) {
    case "thisMonth":
      return {
        startDate: formatLocalDate(new Date(year, month, 1)),
        endDate: getTodayDate(),
      };

    case "lastMonth":
      return {
        startDate: formatLocalDate(new Date(year, month - 1, 1)),
        endDate: formatLocalDate(new Date(year, month, 0)),
      };

    case "thisYear":
      return {
        startDate: `${year}-01-01`,
        endDate: getTodayDate(),
      };

    case "custom":
      return {
        startDate: customStart,
        endDate: customEnd,
      };

    default:
      return {
        startDate: "",
        endDate: "",
      };
  }
};

// ==============================
// DATE FILTERING
// ==============================

export const filterByDate = (transactions, startDate, endDate) => {
  return transactions.filter((transaction) => {
    const date = toInputDate(transaction.date);

    if (!date) return false;

    if (startDate && date < startDate) {
      return false;
    }

    if (endDate && date > endDate) {
      return false;
    }

    return true;
  });
};

// ==============================
// FINANCIAL SUMMARY
// ==============================

export const calculateSummary = (incomes = [], expenses = []) => {
  const incomePaise = incomes.reduce(
    (total, item) => total + toPaise(item.amount),
    0,
  );

  const expensePaise = expenses.reduce(
    (total, item) => total + toPaise(item.amount),
    0,
  );

  const balancePaise = incomePaise - expensePaise;

  const savingsRate =
    incomePaise > 0 ? (balancePaise / incomePaise) * 100 : null;

  return {
    totalIncome: toRupees(incomePaise),
    totalExpenses: toRupees(expensePaise),
    balance: toRupees(balancePaise),
    savingsRate,
    incomeCount: incomes.length,
    expenseCount: expenses.length,
    transactionCount: incomes.length + expenses.length,
  };
};

// ==============================
// MONTHLY CASH FLOW
// ==============================

export const getMonthlyCashFlow = (
  incomes = [],
  expenses = [],
  numberOfMonths = 6,
) => {
  const now = new Date();

  const monthMap = new Map();

  for (let i = numberOfMonths - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

    const key = formatLocalDate(date).slice(0, 7);

    monthMap.set(key, {
      month: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      }),
      income: 0,
      expenses: 0,
    });
  }

  incomes.forEach((income) => {
    const key = toInputDate(income.date).slice(0, 7);

    if (monthMap.has(key)) {
      monthMap.get(key).income += toPaise(income.amount);
    }
  });

  expenses.forEach((expense) => {
    const key = toInputDate(expense.date).slice(0, 7);

    if (monthMap.has(key)) {
      monthMap.get(key).expenses += toPaise(expense.amount);
    }
  });

  return Array.from(monthMap.values()).map((item) => ({
    month: item.month,
    income: toRupees(item.income),
    expenses: toRupees(item.expenses),
    balance: toRupees(item.income - item.expenses),
  }));
};

// ==============================
// NESTED CATEGORY TOTALS
// ==============================

export const calculateCategoryTotals = (categories = [], transactions = []) => {
  const directTotals = new Map();

  const categoryIds = new Set(categories.map((category) => category._id));

  let uncategorizedTotal = 0;

  transactions.forEach((transaction) => {
    const categoryId = getCategoryId(transaction);

    const amount = toPaise(transaction.amount);

    if (!categoryIds.has(categoryId)) {
      uncategorizedTotal += amount;
      return;
    }

    directTotals.set(categoryId, (directTotals.get(categoryId) || 0) + amount);
  });

  const tree = buildCategoryTree(categories);

  const calculateNode = (category) => {
    const children = (category.children || []).map(calculateNode);

    const directAmount = directTotals.get(category._id) || 0;

    const childrenTotal = children.reduce(
      (sum, child) => sum + child.totalPaise,
      0,
    );

    const totalPaise = directAmount + childrenTotal;

    return {
      ...category,
      children,
      directAmount: toRupees(directAmount),
      totalAmount: toRupees(totalPaise),
      totalPaise,
    };
  };

  const result = tree.map(calculateNode);

  if (uncategorizedTotal > 0) {
    result.push({
      _id: "uncategorized",
      name: "Uncategorized",
      children: [],
      directAmount: toRupees(uncategorizedTotal),
      totalAmount: toRupees(uncategorizedTotal),
      totalPaise: uncategorizedTotal,
    });
  }

  return result;
};

// ==============================
// ROOT CATEGORY DISTRIBUTION
// ==============================

export const getCategoryDistribution = (categoryTotals = []) => {
  return categoryTotals
    .filter((category) => category.totalPaise > 0)
    .map((category) => ({
      id: category._id,
      name: category.name,
      value: category.totalAmount,
    }))
    .sort((a, b) => b.value - a.value);
};

// ==============================
// COMBINED TRANSACTIONS
// ==============================

export const getRecentTransactions = (
  incomes = [],
  expenses = [],
  limit = 8,
) => {
  const combined = [
    ...incomes.map((income) => ({
      ...income,
      type: "income",
    })),

    ...expenses.map((expense) => ({
      ...expense,
      type: "expense",
    })),
  ];

  return combined
    .sort((a, b) => {
      const dateDifference = new Date(b.date) - new Date(a.date);

      if (dateDifference !== 0) {
        return dateDifference;
      }

      return new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date);
    })
    .slice(0, limit);
};

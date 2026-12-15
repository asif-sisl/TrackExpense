const mongoose = require("mongoose");

const Expense = require("../models/Expense");
const Category = require("../models/Category");

const { getDescendantIds, getCategoryPath } = require("../utils/categoryTree");

const { toPaise, toRupees } = require("../utils/currency");

const handleError = (res, error) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  console.error(error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

const formatExpense = (expense, categories) => {
  const data = expense.toObject ? expense.toObject() : expense;

  const path = getCategoryPath(data.categoryId, categories);

  return {
    ...data,
    amount: toRupees(data.amount),
    categoryPath: path.map((category) => category.name).join(" / "),
  };
};

const parseDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const createExpense = async (req, res) => {
  try {
    const { title, amount, categoryId, date, description = "" } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Expense title is required",
      });
    }

    let amountInPaise;

    try {
      amountInPaise = toPaise(amount);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (!mongoose.isObjectIdOrHexString(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "A valid category is required",
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      userId: req.user._id,
      type: "expense",
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    const expenseDate = date === undefined ? new Date() : parseDate(date);

    if (!expenseDate) {
      return res.status(400).json({
        success: false,
        message: "Invalid date. Use YYYY-MM-DD",
      });
    }

    const expense = await Expense.create({
      title: title.trim(),
      amount: amountInPaise,
      categoryId,
      userId: req.user._id,
      date: expenseDate,
      description,
    });

    const categories = await Category.find({
      userId: req.user._id,
    }).lean();

    return res.status(201).json({
      success: true,
      message: "Expense created successfully",
      expense: formatExpense(expense, categories),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getExpenses = async (req, res) => {
  try {
    const {
      categoryId,
      startDate,
      endDate,
      search,
      includeDescendants = "true",
    } = req.query;

    const filter = {
      userId: req.user._id,
    };

    const categories = await Category.find({
      userId: req.user._id,
    }).lean();

    if (categoryId !== undefined) {
      if (!mongoose.isObjectIdOrHexString(categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      const category = categories.find(
        (item) => String(item._id) === categoryId.toLowerCase(),
      );

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      if (includeDescendants === "false") {
        filter.categoryId = category._id;
      } else {
        const descendantIds = getDescendantIds(category._id, categories);

        filter.categoryId = {
          $in: descendantIds,
        };
      }
    }

    if (startDate !== undefined || endDate !== undefined) {
      filter.date = {};

      if (startDate !== undefined) {
        const start = parseDate(startDate);

        if (!start) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date",
          });
        }

        filter.date.$gte = start;
      }

      if (endDate !== undefined) {
        const end = parseDate(endDate);

        if (!end) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date",
          });
        }

        end.setUTCDate(end.getUTCDate() + 1);

        filter.date.$lt = end;
      }

      if (
        filter.date.$gte &&
        filter.date.$lt &&
        filter.date.$gte >= filter.date.$lt
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date",
        });
      }
    }

    if (search !== undefined) {
      if (typeof search !== "string" || search.length > 150) {
        return res.status(400).json({
          success: false,
          message: "Invalid search value",
        });
      }

      if (search.trim()) {
        const searchRegex = new RegExp(escapeRegex(search.trim()), "i");

        filter.$or = [{ title: searchRegex }, { description: searchRegex }];
      }
    }

    const expenses = await Expense.find(filter)
      .sort({
        date: -1,
        createdAt: -1,
      })
      .lean();

    const totalAmount = expenses.reduce(
      (total, expense) => total + expense.amount,
      0,
    );

    const formattedExpenses = expenses.map((expense) =>
      formatExpense(expense, categories),
    );

    return res.status(200).json({
      success: true,
      count: expenses.length,
      totalAmount: toRupees(totalAmount),
      expenses: formattedExpenses,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    const categories = await Category.find({
      userId: req.user._id,
    }).lean();

    return res.status(200).json({
      success: true,
      expense: formatExpense(expense, categories),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const { title, amount, categoryId, date, description } = req.body;

    const expense = await Expense.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Expense title is required",
        });
      }

      expense.title = title.trim();
    }

    if (amount !== undefined) {
      try {
        expense.amount = toPaise(amount);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    if (categoryId !== undefined) {
      if (!mongoose.isObjectIdOrHexString(categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      const category = await Category.findOne({
        _id: categoryId,
        userId: req.user._id,
        type: "expense",
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      expense.categoryId = categoryId;
    }

    if (date !== undefined) {
      const expenseDate = parseDate(date);

      if (!expenseDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid date. Use YYYY-MM-DD",
        });
      }

      expense.date = expenseDate;
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string",
        });
      }

      expense.description = description;
    }

    await expense.save();

    const categories = await Category.find({
      userId: req.user._id,
    }).lean();

    return res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense: formatExpense(expense, categories),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
};

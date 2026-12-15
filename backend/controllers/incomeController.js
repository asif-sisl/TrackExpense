const mongoose = require("mongoose");

const Income = require("../models/Income");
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

const formatIncome = (income, categories) => {
  const data = income.toObject ? income.toObject() : income;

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

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getIncomeCategories = (userId) => {
  return Category.find({
    userId,
    type: "income",
  }).lean();
};

const createIncome = async (req, res) => {
  try {
    const { title, amount, categoryId, date, description = "" } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Income title is required",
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
        message: "A valid income category is required",
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      userId: req.user._id,
      type: "income",
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Income category not found",
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    const incomeDate = date === undefined ? new Date() : parseDate(date);

    if (!incomeDate) {
      return res.status(400).json({
        success: false,
        message: "Invalid date. Use YYYY-MM-DD",
      });
    }

    const income = await Income.create({
      title: title.trim(),
      amount: amountInPaise,
      categoryId,
      userId: req.user._id,
      date: incomeDate,
      description,
    });

    const categories = await getIncomeCategories(req.user._id);

    return res.status(201).json({
      success: true,
      message: "Income created successfully",
      income: formatIncome(income, categories),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getIncomes = async (req, res) => {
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

    const categories = await getIncomeCategories(req.user._id);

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
          message: "Income category not found",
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

    const incomes = await Income.find(filter)
      .sort({
        date: -1,
        createdAt: -1,
      })
      .lean();

    const totalAmount = incomes.reduce(
      (total, income) => total + income.amount,
      0,
    );

    return res.status(200).json({
      success: true,
      count: incomes.length,
      totalAmount: toRupees(totalAmount),
      incomes: incomes.map((income) => formatIncome(income, categories)),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getIncomeById = async (req, res) => {
  try {
    const income = await Income.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    const categories = await getIncomeCategories(req.user._id);

    return res.status(200).json({
      success: true,
      income: formatIncome(income, categories),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateIncome = async (req, res) => {
  try {
    const income = await Income.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    const { title, amount, categoryId, date, description } = req.body;

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Income title is required",
        });
      }

      income.title = title.trim();
    }

    if (amount !== undefined) {
      try {
        income.amount = toPaise(amount);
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
          message: "Invalid income category ID",
        });
      }

      const category = await Category.findOne({
        _id: categoryId,
        userId: req.user._id,
        type: "income",
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Income category not found",
        });
      }

      income.categoryId = categoryId;
    }

    if (date !== undefined) {
      const parsedDate = parseDate(date);

      if (!parsedDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid date. Use YYYY-MM-DD",
        });
      }

      income.date = parsedDate;
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be a string",
        });
      }

      income.description = description;
    }

    await income.save();

    const categories = await getIncomeCategories(req.user._id);

    return res.status(200).json({
      success: true,
      message: "Income updated successfully",
      income: formatIncome(income, categories),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!income) {
      return res.status(404).json({
        success: false,
        message: "Income not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Income deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createIncome,
  getIncomes,
  getIncomeById,
  updateIncome,
  deleteIncome,
};

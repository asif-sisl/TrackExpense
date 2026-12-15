const mongoose = require("mongoose");
const Category = require("../models/Category");
const Expense = require("../models/Expense");
const Income = require("../models/Income");

const {
  buildCategoryTree,
  getDescendantIds,
  getCategoryPath,
} = require("../utils/categoryTree");

const handleError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A category with this name already exists under the same parent",
    });
  }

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

const createCategory = async (req, res) => {
  try {
    const { name, parentId = null, type = "expense" } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type",
      });
    }

    if (parentId !== null) {
      if (!mongoose.isObjectIdOrHexString(parentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent category ID",
        });
      }

      const parent = await Category.findOne({
        _id: parentId,
        userId: req.user._id,
      });

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent category not found",
        });
      }

      if (parent.type !== type) {
        return res.status(400).json({
          success: false,
          message: "Parent and child categories must have the same type",
        });
      }
    }

    const category = await Category.create({
      name: name.trim(),
      type,
      parentId,
      userId: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getCategories = async (req, res) => {
  try {
    const { type = "expense" } = req.query;

    if (!["income", "expense", "all"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type",
      });
    }

    const filter = {
      userId: req.user._id,
    };

    if (type !== "all") {
      filter.type = type;
    }

    const categories = await Category.find(filter).sort({ name: 1 }).lean();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getCategoryTree = async (req, res) => {
  try {
    const { type = "expense" } = req.query;

    if (!["income", "expense", "all"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category type",
      });
    }

    const filter = {
      userId: req.user._id,
    };

    if (type !== "all") {
      filter.type = type;
    }

    const categories = await Category.find(filter).sort({ name: 1 }).lean();

    const tree = buildCategoryTree(categories);

    return res.status(200).json({
      success: true,
      count: categories.length,
      tree,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name, type, parentId } = req.body;

    if (type !== undefined || parentId !== undefined) {
      return res.status(400).json({
        success: false,
        message: "Category type and parent cannot be changed",
      });
    }

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await Category.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    category.name = name.trim();

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const hasChildren = await Category.exists({
      parentId: category._id,
      userId: req.user._id,
    });

    if (hasChildren) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a category that contains subcategories",
      });
    }

    const [hasExpenses, hasIncome] = await Promise.all([
      Expense.exists({
        categoryId: category._id,
        userId: req.user._id,
      }),

      Income.exists({
        categoryId: category._id,
        userId: req.user._id,
      }),
    ]);

    if (hasExpenses || hasIncome) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a category that contains transactions",
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getCategoryDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const categories = await Category.find({
      userId: req.user._id,
    }).lean();

    const category = categories.find((item) => String(item._id) === id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const path = getCategoryPath(id, categories);

    const descendantIds = getDescendantIds(id, categories);

    return res.status(200).json({
      success: true,
      category,
      path,
      fullPath: path.map((item) => item.name).join(" / "),
      descendantIds,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryTree,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryDetails,
};

const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      maxlength: 100,
    },

    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
      default: "expense",
      immutable: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

categorySchema.index({
  userId: 1,
  type: 1,
  parentId: 1,
});

categorySchema.index(
  {
    userId: 1,
    type: 1,
    parentId: 1,
    name: 1,
  },
  {
    unique: true,
    collation: {
      locale: "en",
      strength: 2,
    },
  },
);

module.exports = mongoose.model("Category", categorySchema);

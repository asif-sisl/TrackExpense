const mongoose = require("mongoose");

const incomeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Income title is required"],
      trim: true,
      maxlength: 150,
    },

    amount: {
      type: Number,
      required: [true, "Income amount is required"],
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Amount must be an integer in paise",
      },
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

incomeSchema.index({
  userId: 1,
  date: -1,
});

incomeSchema.index({
  userId: 1,
  categoryId: 1,
  date: -1,
});

module.exports = mongoose.model("Income", incomeSchema);

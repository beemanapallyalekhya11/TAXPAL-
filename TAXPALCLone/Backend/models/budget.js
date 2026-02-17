const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  category: {
    type: String,
    required: true
  },
  limit: {
    type: Number,
    required: true,
    min: 0
  },
  month: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}$/ // Format: YYYY-MM
  }
}, { timestamps: true });

// Index for faster queries
budgetSchema.index({ user_id: 1, month: -1 });
budgetSchema.index({ user_id: 1, category: 1 });

// Prevent duplicate budgets for same user, category, and month
budgetSchema.index({ user_id: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);

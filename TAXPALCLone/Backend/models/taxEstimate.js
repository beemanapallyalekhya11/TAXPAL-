const mongoose = require("mongoose");

const taxEstimateSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  quarter: {
    type: String,
    required: true,
    enum: ['Q1', 'Q2', 'Q3', 'Q4']
  },
  estimated_tax: {
    type: Number,
    required: true,
    min: 0
  },
  taxable_income: {
    type: Number,
    default: 0
  },
  tax_rate: {
    type: Number,
    default: 0
  },
  deductions: {
    type: Number,
    default: 0
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for faster queries
taxEstimateSchema.index({ user_id: 1, date: -1 });
taxEstimateSchema.index({ user_id: 1, quarter: 1 });

module.exports = mongoose.model("TaxEstimate", taxEstimateSchema);

const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  report_type: {
    type: String,
    enum: ['financial', 'tax', 'budget', 'custom', 'summary', 'detailed'],
    required: true
  },
  report_period: {
    type: String,
    required: true
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  totals: {
    income: { type: Number, default: 0 },
    expenses: { type: Number, default: 0 },
    net: { type: Number, default: 0 },
    tax_estimate: { type: Number, default: 0 }
  },
  filters: {
    categories: [String],
    transaction_types: [String]
  },
  generated_at: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for faster queries
reportSchema.index({ user_id: 1, generated_at: -1 });
reportSchema.index({ user_id: 1, report_type: 1 });

module.exports = mongoose.model("Report", reportSchema);

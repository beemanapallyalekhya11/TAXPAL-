const TaxEstimate = require("../models/taxEstimate");
const Transaction = require("../models/transaction");

// ================= GET ALL TAX ESTIMATES =================
exports.getAllTaxEstimates = async (req, res) => {
  try {
    const taxEstimates = await TaxEstimate.find({ user_id: req.user.userId })
      .sort({ date: -1 });
    
    res.status(200).json({ taxEstimates });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET TAX ESTIMATE BY ID =================
exports.getTaxEstimateById = async (req, res) => {
  try {
    const taxEstimate = await TaxEstimate.findOne({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!taxEstimate) {
      return res.status(404).json({ message: "Tax estimate not found" });
    }

    res.status(200).json({ taxEstimate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CALCULATE AND CREATE TAX ESTIMATE =================
exports.calculateTax = async (req, res) => {
  try {
    const { quarter, income, deductions } = req.body;

    if (!quarter || income === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!['Q1', 'Q2', 'Q3', 'Q4'].includes(quarter)) {
      return res.status(400).json({ message: "Quarter must be Q1, Q2, Q3, or Q4" });
    }

    const taxableIncome = income - (deductions || 0);
    let taxRate = 0;

    // Tax brackets
    if (taxableIncome <= 30000) {
      taxRate = 0.15;
    } else if (taxableIncome <= 100000) {
      taxRate = 0.25;
    } else {
      taxRate = 0.35;
    }

    const estimatedTax = taxableIncome * taxRate;

    const taxEstimate = new TaxEstimate({
      user_id: req.user.userId,
      quarter,
      estimated_tax: estimatedTax,
      taxable_income: taxableIncome,
      tax_rate: taxRate,
      deductions: deductions || 0,
      date: new Date()
    });

    await taxEstimate.save();

    res.status(201).json({
      message: "Tax estimate calculated successfully",
      taxEstimate,
      calculation: {
        estimatedTax,
        taxableIncome,
        taxRate
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE TAX ESTIMATE =================
exports.deleteTaxEstimate = async (req, res) => {
  try {
    const taxEstimate = await TaxEstimate.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!taxEstimate) {
      return res.status(404).json({ message: "Tax estimate not found" });
    }

    res.status(200).json({ message: "Tax estimate deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET STATISTICS =================
exports.getStats = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user_id: req.user.userId });

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const net = income - expenses;

    const latestTaxEstimate = await TaxEstimate.findOne({ user_id: req.user.userId })
      .sort({ date: -1 });

    const latestTax = latestTaxEstimate ? latestTaxEstimate.estimated_tax : 0;

    res.status(200).json({
      income,
      expenses,
      net,
      latestTax
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

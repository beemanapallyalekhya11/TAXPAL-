const Budget = require("../models/budget");
const Transaction = require("../models/transaction");

// ================= GET ALL BUDGETS =================
exports.getAllBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({ user_id: req.user.userId })
      .sort({ month: -1, category: 1 });
    
    res.status(200).json({ budgets });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET BUDGET BY ID =================
exports.getBudgetById = async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.status(200).json({ budget });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CREATE BUDGET =================
exports.createBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;

    if (!category || !limit || !month) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if budget already exists for this user, category, and month
    const existingBudget = await Budget.findOne({
      user_id: req.user.userId,
      category,
      month
    });

    if (existingBudget) {
      return res.status(400).json({ 
        message: "Budget already exists for this category and month" 
      });
    }

    const budget = new Budget({
      user_id: req.user.userId,
      category,
      limit: parseFloat(limit),
      month
    });

    await budget.save();

    res.status(201).json({
      message: "Budget created successfully",
      budget
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: "Budget already exists for this category and month" 
      });
    }
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE BUDGET =================
exports.updateBudget = async (req, res) => {
  try {
    const { category, limit, month } = req.body;

    const budget = await Budget.findOne({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    if (category) budget.category = category;
    if (limit !== undefined) budget.limit = parseFloat(limit);
    if (month) budget.month = month;

    await budget.save();

    res.status(200).json({
      message: "Budget updated successfully",
      budget
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE BUDGET =================
exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.status(200).json({ message: "Budget deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET BUDGET STATUS =================
exports.getBudgetStatus = async (req, res) => {
  try {
    const budgets = await Budget.find({ user_id: req.user.userId });

    const budgetsWithStatus = await Promise.all(
      budgets.map(async (budget) => {
        // Calculate spent amount for this budget's category and month
        const monthStart = new Date(budget.month + '-01');
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        monthEnd.setDate(0); // Last day of the month

        const expenses = await Transaction.find({
          user_id: req.user.userId,
          type: 'expense',
          category: budget.category,
          date: {
            $gte: monthStart,
            $lte: monthEnd
          }
        });

        const spent = expenses.reduce((sum, t) => sum + t.amount, 0);
        const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
        
        let status = 'normal';
        if (percentage >= 90) status = 'danger';
        else if (percentage >= 75) status = 'warning';

        return {
          ...budget.toObject(),
          spent,
          percentage: Math.round(percentage * 100) / 100,
          status
        };
      })
    );

    res.status(200).json({ budgets: budgetsWithStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

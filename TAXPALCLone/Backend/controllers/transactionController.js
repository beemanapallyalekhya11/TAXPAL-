const Transaction = require("../models/transaction");

// ================= GET ALL TRANSACTIONS =================
exports.getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user_id: req.user.userId })
      .sort({ date: -1 });
    
    res.status(200).json({ transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET TRANSACTION BY ID =================
exports.getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.status(200).json({ transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CREATE TRANSACTION =================
exports.createTransaction = async (req, res) => {
  try {
    const { type, category, amount, date, description } = req.body;

    if (!type || !category || !amount || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: "Type must be 'income' or 'expense'" });
    }

    const transaction = new Transaction({
      user_id: req.user.userId,
      type,
      category,
      amount: parseFloat(amount),
      date: new Date(date),
      description: description || ''
    });

    await transaction.save();

    res.status(201).json({
      message: "Transaction created successfully",
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE TRANSACTION =================
exports.updateTransaction = async (req, res) => {
  try {
    const { type, category, amount, date, description } = req.body;

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    if (type) transaction.type = type;
    if (category) transaction.category = category;
    if (amount !== undefined) transaction.amount = parseFloat(amount);
    if (date) transaction.date = new Date(date);
    if (description !== undefined) transaction.description = description;

    await transaction.save();

    res.status(200).json({
      message: "Transaction updated successfully",
      transaction
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE TRANSACTION =================
exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET TRANSACTIONS BY TYPE =================
exports.getTransactionsByType = async (req, res) => {
  try {
    const { type } = req.params;
    
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ message: "Type must be 'income' or 'expense'" });
    }

    const transactions = await Transaction.find({
      user_id: req.user.userId,
      type
    }).sort({ date: -1 });

    res.status(200).json({ transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

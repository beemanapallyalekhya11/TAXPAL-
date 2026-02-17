const Report = require("../models/report");
const Transaction = require("../models/transaction");
const TaxEstimate = require("../models/taxEstimate");
const Budget = require("../models/budget");
const generatePDF = require("../utils/generatePDF");
const generateCSV = require("../utils/generateCSV");

// ================= GET ALL REPORTS =================
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find({ user_id: req.user.userId })
      .sort({ generated_at: -1 });
    
    res.status(200).json({ reports });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET REPORT BY ID =================
exports.getReportById = async (req, res) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.status(200).json({ report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CREATE AND SAVE REPORT =================
exports.createReport = async (req, res) => {
  try {
    const { report_type, report_period, start_date, end_date, filters } = req.body;

    if (!report_type || !report_period || !start_date || !end_date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Fetch transactions for the period
    const query = {
      user_id: req.user.userId,
      date: {
        $gte: new Date(start_date),
        $lte: new Date(end_date)
      }
    };

    if (filters?.categories?.length > 0) {
      query.category = { $in: filters.categories };
    }

    if (filters?.transaction_types?.length > 0) {
      query.type = { $in: filters.transaction_types };
    }

    const transactions = await Transaction.find(query);

    // Calculate totals
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const net = income - expenses;

    // Get latest tax estimate
    const latestTaxEstimate = await TaxEstimate.findOne({ user_id: req.user.userId })
      .sort({ date: -1 });

    const tax_estimate = latestTaxEstimate ? latestTaxEstimate.estimated_tax : 0;

    // Create and save report
    const report = new Report({
      user_id: req.user.userId,
      report_type,
      report_period,
      start_date: new Date(start_date),
      end_date: new Date(end_date),
      totals: {
        income,
        expenses,
        net,
        tax_estimate
      },
      filters: filters || {},
      generated_at: new Date()
    });

    await report.save();

    res.status(201).json({
      message: "Report created successfully",
      report
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GENERATE PDF REPORT =================
exports.generatePDF = async (req, res) => {
  try {
    const { reportPeriod, reportType, transactions, totals } = req.body;
    
    if (!reportPeriod || !reportType || !totals) {
      return res.status(400).json({ message: "Missing required report data" });
    }

    const reportData = {
      reportPeriod,
      reportType,
      transactions: transactions || [],
      totals
    };

    // Map frontend report types to database enum values
    const dbReportType = reportType === 'summary' ? 'financial' : 
                        reportType === 'detailed' ? 'financial' : 
                        reportType;

    // Save report to database (optional - don't fail if it fails)
    try {
      const report = new Report({
        user_id: req.user.userId,
        report_type: dbReportType,
        report_period: reportPeriod,
        start_date: new Date(),
        end_date: new Date(),
        totals,
        generated_at: new Date()
      });
      await report.save();
    } catch (dbError) {
      // Log but don't fail the PDF generation
      console.error('Failed to save report to database:', dbError.message);
    }

    generatePDF(res, reportData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GENERATE CSV REPORT =================
exports.generateCSV = async (req, res) => {
  try {
    const { reportPeriod, reportType, transactions, totals } = req.body;
    
    if (!reportPeriod || !reportType || !totals) {
      return res.status(400).json({ message: "Missing required report data" });
    }

    const reportData = {
      reportPeriod,
      reportType,
      transactions: transactions || [],
      totals
    };

    // Map frontend report types to database enum values
    const dbReportType = reportType === 'summary' ? 'financial' : 
                        reportType === 'detailed' ? 'financial' : 
                        reportType;

    // Save report to database (optional - don't fail if it fails)
    try {
      const report = new Report({
        user_id: req.user.userId,
        report_type: dbReportType,
        report_period: reportPeriod,
        start_date: new Date(),
        end_date: new Date(),
        totals,
        generated_at: new Date()
      });
      await report.save();
    } catch (dbError) {
      // Log but don't fail the CSV generation
      console.error('Failed to save report to database:', dbError.message);
    }

    generateCSV(res, reportData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DELETE REPORT =================
exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.userId
    });

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.status(200).json({ message: "Report deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

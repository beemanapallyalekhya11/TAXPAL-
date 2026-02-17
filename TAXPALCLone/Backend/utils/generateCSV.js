const { Parser } = require("json2csv");

const generateCSV = (res, reportData) => {
  const { reportPeriod, reportType, transactions, totals } = reportData;
  
  // Format date properly
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
  };

  let csvRows = [];

  // Header Section
  csvRows.push(['Report Title', 'Report Period', 'Report Type', 'Generated Date']);
  csvRows.push([
    'TAXPAL FINANCIAL REPORT',
    reportPeriod,
    reportType === 'summary' ? 'Summary' : reportType === 'detailed' ? 'Detailed' : reportType,
    formatDate(new Date())
  ]);

  // Empty row separator
  csvRows.push(['', '', '', '']);

  // Financial Summary Section
  csvRows.push(['Financial Summary', '', '', '']);
  csvRows.push(['Total Income', `$${totals.income.toFixed(2)}`, '', '']);
  csvRows.push(['Total Expenses', `$${totals.expenses.toFixed(2)}`, '', '']);
  csvRows.push(['Net Income', `$${totals.net.toFixed(2)}`, '', '']);

  // Empty row separator
  csvRows.push(['', '', '', '']);

  // Transactions Section
  if (transactions && transactions.length > 0) {
    csvRows.push(['Recent Transactions', '', '', '', '']);
    
    // Table header
    csvRows.push(['Date', 'Description', 'Category', 'Amount', 'Type']);

    // Get last 5 transactions
    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    recentTransactions.forEach(txn => {
      csvRows.push([
        formatDate(txn.date),
        txn.description || '-',
        txn.category,
        `$${txn.amount.toFixed(2)}`,
        txn.type === 'income' ? 'Income' : 'Expense'
      ]);
    });
  }

  // Convert to CSV format with proper escaping
  const csvContent = csvRows.map(row => {
    return row.map(cell => {
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (cell === null || cell === undefined) return '';
      const cellStr = String(cell);
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(',');
  }).join('\n');

  res.header("Content-Type", "text/csv");
  res.attachment(`taxpal_report_${reportPeriod}.csv`);
  res.send(csvContent);
};

module.exports = generateCSV;

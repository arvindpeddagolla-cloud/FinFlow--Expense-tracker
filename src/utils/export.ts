import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { Income, Expense } from "../services/db";

// Helper to format currency
const formatCurrency = (val: number) => {
  return "Rs " + val.toLocaleString("en-IN");
};

export const exportToPDF = (incomes: Income[], expenses: Expense[], month: string) => {
  const doc = new jsPDF() as any;
  
  // Title
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text("FinFlow Financial Ledger Report", 14, 20);
  
  doc.setFontSize(10);
  doc.setFont("Helvetica", "normal");
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Generated on: ${new Date().toLocaleDateString()} | Active Month: ${month}`, 14, 26);
  
  // Draw divider line
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.line(14, 30, 196, 30);

  // Totals calculations
  const incTotal = incomes.reduce((s, i) => s + i.amount, 0);
  const expTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const savings = incTotal - expTotal;

  doc.setFontSize(11);
  doc.setFont("Helvetica", "bold");
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text("Portfolio Summary:", 14, 38);

  doc.setFont("Helvetica", "normal");
  doc.text(`Total Income: ${formatCurrency(incTotal)}`, 14, 45);
  doc.text(`Total Expenses: ${formatCurrency(expTotal)}`, 80, 45);
  doc.text(`Net Savings: ${formatCurrency(savings)}`, 140, 45);

  doc.line(14, 50, 196, 50);

  // Expenses Table
  doc.setFont("Helvetica", "bold");
  doc.text("Expense Transactions Ledger", 14, 58);
  
  const expenseRows = expenses.map(e => [
    e.date,
    e.title,
    e.category,
    e.paymentMethod,
    formatCurrency(e.amount)
  ]);

  doc.autoTable({
    startY: 62,
    head: [["Date", "Description", "Category", "Payment Method", "Amount"]],
    body: expenseRows.length > 0 ? expenseRows : [["—", "No transactions logged", "—", "—", "—"]],
    theme: "striped",
    headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
    styles: { font: "Helvetica", fontSize: 9 }
  });

  // Incomes Table
  const nextY = doc.lastAutoTable.finalY + 12;
  doc.setFont("Helvetica", "bold");
  doc.text("Income Records Ledger", 14, nextY);

  const incomeRows = incomes.map(i => [
    i.date,
    i.source,
    i.notes || "—",
    formatCurrency(i.amount)
  ]);

  doc.autoTable({
    startY: nextY + 4,
    head: [["Date", "Source Category", "Notes", "Amount"]],
    body: incomeRows.length > 0 ? incomeRows : [["—", "No records logged", "—", "—"]],
    theme: "striped",
    headStyles: { fillColor: [16, 185, 129] }, // Emerald-500
    styles: { font: "Helvetica", fontSize: 9 }
  });

  // Save the PDF
  doc.save(`FinFlow_Ledger_Report_${month}.pdf`);
};

export const exportToExcel = (incomes: Income[], expenses: Expense[], month: string) => {
  const wb = XLSX.utils.book_new();

  // 1. Summary Sheet
  const incTotal = incomes.reduce((s, i) => s + i.amount, 0);
  const expTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const savings = incTotal - expTotal;

  const summaryData = [
    ["FinFlow Financial Ledger Summary", ""],
    ["Report Month", month],
    ["Generated On", new Date().toLocaleDateString()],
    ["", ""],
    ["Metric", "Value (INR)"],
    ["Total Income", incTotal],
    ["Total Expenses", expTotal],
    ["Net Savings", savings],
    ["Savings Rate", incTotal > 0 ? `${Math.round((savings / incTotal) * 100)}%` : "0%"]
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  // 2. Expenses Sheet
  const expensesData = expenses.map(e => ({
    Date: e.date,
    Description: e.title,
    Category: e.category,
    "Payment Method": e.paymentMethod,
    "Amount (INR)": e.amount,
    Notes: e.description || ""
  }));
  const wsExpenses = XLSX.utils.json_to_sheet(expensesData);
  XLSX.utils.book_append_sheet(wb, wsExpenses, "Expenses Ledger");

  // 3. Incomes Sheet
  const incomesData = incomes.map(i => ({
    Date: i.date,
    Source: i.source,
    "Amount (INR)": i.amount,
    Notes: i.notes || ""
  }));
  const wsIncomes = XLSX.utils.json_to_sheet(incomesData);
  XLSX.utils.book_append_sheet(wb, wsIncomes, "Income Records");

  // Download Excel Workbook
  XLSX.writeFile(wb, `FinFlow_Financials_${month}.xlsx`);
};
export default { exportToPDF, exportToExcel };

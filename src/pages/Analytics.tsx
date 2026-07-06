import React from "react";
import { useFinance } from "../context/FinanceContext";
import { Line, Bar, Pie, Doughnut } from "react-chartjs-2";
import { getChartOptions, chartColors } from "../components/PremiumChart";

export const Analytics: React.FC = () => {
  const { incomes, expenses, budgets } = useFinance();
  const currentMonthStr = "2026-07";
  const darkMode = true; // Premium defaults

  // Helper: group data by categories for current month (July 2026)
  const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonthStr));
  const categoryTotals: { [cat: string]: number } = {};
  monthlyExpenses.forEach(exp => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
  });

  const categories = Object.keys(categoryTotals);
  const categoryValues = Object.values(categoryTotals);

  // Chart 1: Expense Distribution (Pie)
  const pieData = {
    labels: categories.length > 0 ? categories : ["No Data"],
    datasets: [
      {
        data: categoryValues.length > 0 ? categoryValues : [1],
        backgroundColor: [
          "#4f46e5", "#06b6d4", "#f43f5e", "#10b981", "#f59e0b",
          "#8b5cf6", "#ec4899", "#3b82f6", "#14b8a6", "#f97316"
        ],
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.08)"
      }
    ]
  };

  // Helper: monthly trends (June vs July)
  const months = ["2026-05", "2026-06", "2026-07"];
  const monthLabels = ["May 2026", "June 2026", "July 2026"];

  const getMonthlyIncomeTotals = () => {
    return months.map(m => incomes.filter(i => i.date.startsWith(m)).reduce((s, item) => s + item.amount, 0));
  };

  const getMonthlyExpenseTotals = () => {
    return months.map(m => expenses.filter(e => e.date.startsWith(m)).reduce((s, item) => s + item.amount, 0));
  };

  const monthlyIncomes = getMonthlyIncomeTotals();
  const monthlyExpensesTotal = getMonthlyExpenseTotals();
  const monthlySavings = monthlyIncomes.map((inc, idx) => inc - monthlyExpensesTotal[idx]);

  // Chart 2: Monthly Spending (Bar)
  const monthlySpendingData = {
    labels: monthLabels,
    datasets: [
      {
        label: "Spending Amount",
        data: monthlyExpensesTotal,
        backgroundColor: chartColors.rose.solid,
        borderRadius: 8,
        barThickness: 32
      }
    ]
  };

  // Chart 3: Income vs Expense (Line)
  const incomeVsExpenseData = {
    labels: monthLabels,
    datasets: [
      {
        label: "Total Income",
        data: monthlyIncomes,
        borderColor: chartColors.emerald.solid,
        backgroundColor: "rgba(16, 185, 129, 0.05)",
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: chartColors.emerald.solid
      },
      {
        label: "Total Expenses",
        data: monthlyExpensesTotal,
        borderColor: chartColors.rose.solid,
        backgroundColor: "rgba(244, 63, 94, 0.05)",
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: chartColors.rose.solid
      }
    ]
  };

  // Chart 4: Savings Trend (Line)
  const savingsTrendData = {
    labels: monthLabels,
    datasets: [
      {
        label: "Monthly Savings Growth",
        data: monthlySavings,
        borderColor: chartColors.cyan.solid,
        backgroundColor: "rgba(6, 182, 212, 0.05)",
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: chartColors.cyan.solid
      }
    ]
  };

  // Chart 5: Category Comparison (Bar)
  const categoryComparisonData = {
    labels: categories.length > 0 ? categories : ["No Data"],
    datasets: [
      {
        label: "Logged Expenditure",
        data: categoryValues,
        backgroundColor: chartColors.indigo.solid,
        borderRadius: 6,
        barThickness: 24
      }
    ]
  };

  // Chart 6: Budget Utilization (Doughnut / progress ring)
  const activeBudget = budgets.find(b => b.month === currentMonthStr) || budgets[0];
  const totalBudget = activeBudget ? activeBudget.monthlyBudget : 50000;
  const currentExpensesSum = monthlyExpenses.reduce((s, e) => s + e.amount, 0);
  const remainingBudget = Math.max(0, totalBudget - currentExpensesSum);

  const budgetUtilizationData = {
    labels: ["Spent", "Remaining Budget"],
    datasets: [
      {
        data: [currentExpensesSum, remainingBudget],
        backgroundColor: [
          currentExpensesSum > totalBudget ? "#f43f5e" : "#4f46e5",
          "rgba(148, 163, 184, 0.1)"
        ],
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.08)",
        hoverOffset: 4
      }
    ]
  };

  const chartOptions = getChartOptions(darkMode);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Smart Analytics</h2>
        <p className="text-slate-400 text-xs font-semibold">Granular graphs and comparisons on your monthly spending habits.</p>
      </div>

      {/* Grid containing charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Chart 1: Expense Distribution */}
        <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[380px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Expense Distribution (Current Month)</h4>
          <div className="flex-1 relative flex items-center justify-center">
            {categories.length === 0 ? (
              <p className="text-xs text-slate-500">No data recorded.</p>
            ) : (
              <Pie data={pieData} options={{ ...chartOptions, maintainAspectRatio: false }} />
            )}
          </div>
        </div>

        {/* Chart 2: Budget Utilization Doughnut */}
        <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[380px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Budget Utilization Ring</h4>
          <div className="flex-1 relative flex items-center justify-center">
            <Doughnut 
              data={budgetUtilizationData} 
              options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    ...chartOptions.plugins.tooltip,
                    callbacks: {
                      label: function(context: any) {
                        return `${context.label}: ₹${context.raw.toLocaleString('en-IN')}`;
                      }
                    }
                  }
                }
              }} 
            />
          </div>
        </div>

        {/* Chart 3: Monthly Spending */}
        <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[380px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Monthly Spending Comparison</h4>
          <div className="flex-1 relative">
            <Bar data={monthlySpendingData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 4: Income vs Expense */}
        <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[380px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Income vs Expense Growth</h4>
          <div className="flex-1 relative">
            <Line data={incomeVsExpenseData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 5: Savings Trend */}
        <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[380px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Savings Velocity Trend</h4>
          <div className="flex-1 relative">
            <Line data={savingsTrendData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 6: Category Comparison */}
        <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[380px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Category Expenditure Value</h4>
          <div className="flex-1 relative">
            {categories.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">No data recorded.</div>
            ) : (
              <Bar data={categoryComparisonData} options={chartOptions} />
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
export default Analytics;

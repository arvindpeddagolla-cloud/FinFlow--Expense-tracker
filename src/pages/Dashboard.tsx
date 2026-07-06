import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PiggyBank, 
  Plus, 
  ArrowRight,
  TrendingUp as IconUp,
  AlertTriangle,
  BrainCircuit,
  Calendar,
  Sparkles,
  Trophy,
  Download,
  FileSpreadsheet
} from "lucide-react";
import { exportToPDF, exportToExcel } from "../utils/export";

export const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const { totals, healthScore, healthLabel, healthColor, incomes, expenses, budgets, notifications } = useFinance();
  const navigate = useNavigate();

  const [quote, setQuote] = useState("");

  const quotes = [
    "Do not save what is left after spending, but spend what is left after saving. — Warren Buffett",
    "Beware of little expenses; a small leak will sink a great ship. — Benjamin Franklin",
    "Money is a terrible master but an excellent servant. — P.T. Barnum",
    "It's not how much money you make, but how much money you keep. — Robert Kiyosaki",
    "The safe way to double your money is to fold it over once and put it in your pocket. — Kin Hubbard"
  ];

  useEffect(() => {
    // Select quote of the day
    const idx = new Date().getDay() % quotes.length;
    setQuote(quotes[idx]);
  }, []);

  const formatDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const getRecentTransactions = () => {
    const formattedIncomes = incomes.map(inc => ({
      id: inc.id || "",
      title: inc.source,
      amount: inc.amount,
      date: inc.date,
      type: "income" as const,
      category: "💰 Income"
    }));

    const formattedExpenses = expenses.map(exp => ({
      id: exp.id || "",
      title: exp.title,
      amount: exp.amount,
      date: exp.date,
      type: "expense" as const,
      category: exp.category
    }));

    return [...formattedIncomes, ...formattedExpenses]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  };

  const recentTx = getRecentTransactions();

  // Simple static trend calculations
  const getSavingsRate = () => {
    if (totals.income === 0) return 0;
    return Math.round((totals.savings / totals.income) * 100);
  };

  return (
    <div className="space-y-8 animate-float-slow">
      
      {/* Welcome & Motivational Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">
            Hello, <span className="text-neon-gradient">{profile?.name?.split(" ")[0] || "John"}</span>!
          </h2>
          <p className="text-slate-400 text-xs font-semibold flex items-center gap-1.5 mt-1.5">
            <Calendar size={14} /> {formatDate()}
          </p>
        </div>
        <div className="max-w-md bg-white/40 dark:bg-slate-900/30 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/40 p-4 rounded-2xl">
          <p className="text-[11px] italic text-slate-500 dark:text-slate-400 leading-relaxed font-medium">"{quote}"</p>
        </div>
      </div>

      {/* Aggregated Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Income */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/60 hover:scale-[1.02] transition-transform">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Income</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              ₹{totals.income.toLocaleString("en-IN")}
            </h3>
            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
              <IconUp size={10} /> +8.5% vs last month
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <TrendingUp size={22} />
          </div>
        </div>

        {/* Total Expenses */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/60 hover:scale-[1.02] transition-transform">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Expenses</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              ₹{totals.expense.toLocaleString("en-IN")}
            </h3>
            <span className="text-[10px] text-rose-500 font-bold flex items-center gap-1">
              {totals.budgetUsagePercent > 80 ? (
                <>⚠️ High usage rate</>
              ) : (
                <>-4.2% vs last month</>
              )}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <TrendingDown size={22} />
          </div>
        </div>

        {/* Remaining Budget */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/60 hover:scale-[1.02] transition-transform">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Remaining Budget</span>
            <h3 className={`text-2xl font-extrabold ${
              (totals.budget - totals.expense) < 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'
            }`}>
              ₹{(totals.budget - totals.expense).toLocaleString("en-IN")}
            </h3>
            <span className="text-[10px] text-indigo-500 dark:text-cyan-400 font-bold">
              Limit: ₹{totals.budget.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 dark:bg-cyan-500/10 text-indigo-500 dark:text-cyan-400 flex items-center justify-center">
            <Wallet size={22} />
          </div>
        </div>

        {/* Total Savings */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/60 hover:scale-[1.02] transition-transform">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Savings</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              ₹{totals.savings.toLocaleString("en-IN")}
            </h3>
            <span className="text-[10px] text-amber-500 font-bold">
              Savings Rate: {getSavingsRate()}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <PiggyBank size={22} />
          </div>
        </div>

      </div>

      {/* Main Grid: Health Score Dial & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Financial Health Score & Quick AI insights */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Health Score Circular Dial */}
          <div className="glass-card p-6 border border-slate-200/60 text-center relative overflow-hidden">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Financial Health Score</h4>
            
            {/* Speedometer Circular Visualizer */}
            <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(148, 163, 184, 0.1)" strokeWidth="8" />
                {/* Active Colored Ring */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * healthScore) / 100}
                  className={`transition-all duration-1000 ease-out ${healthColor}`}
                />
              </svg>
              {/* Inner Value Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold tracking-tight">{healthScore}</span>
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">out of 100</span>
              </div>
            </div>

            <div className="mt-6 space-y-1">
              <span className={`text-lg font-extrabold ${healthColor}`}>{healthLabel}</span>
              <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto leading-relaxed">
                Calculated in real-time from savings velocity and category limits.
              </p>
            </div>
          </div>

          {/* Quick AI Advisor Recommendation Teaser */}
          <div className="glass-card p-5 border border-indigo-500/10 dark:border-cyan-500/15 bg-gradient-to-tr from-indigo-500/[0.03] to-purple-500/[0.03] rounded-2xl flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 dark:bg-cyan-500/20 text-indigo-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <BrainCircuit size={20} className="animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold tracking-wide">FinFlow AI Insight</span>
                <Sparkles size={12} className="text-amber-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                {totals.expense > totals.income ? (
                  "Warning: Your cash burn is higher than earnings this month. Limit optional Shopping."
                ) : totals.budgetUsagePercent > 85 ? (
                  "Critical: You are close to exceeding your total budget. Delay non-essential purchases."
                ) : (
                  "Great job! You have saved ₹" + totals.savings.toLocaleString('en-IN') + " so far. Consider transferring this to savings interest vaults."
                )}
              </p>
              <button 
                onClick={() => navigate("/ai-advisor")}
                className="text-[10px] font-bold text-indigo-500 dark:text-cyan-400 hover:underline flex items-center gap-0.5"
              >
                Ask FinFlow AI <ArrowRight size={10} />
              </button>
            </div>
          </div>

        </div>

        {/* Right: Recent Transactions & Quick Entry Modals */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Quick Actions Panel */}
          <div className="glass-card p-6 border border-slate-200/60">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">Quick Actions</h4>
              <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Trophy size={10} /> Earn Points on Log
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => navigate("/income")}
                className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all text-emerald-500 group"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus size={20} />
                </div>
                <span className="text-xs font-bold">Record Income</span>
              </button>
              <button
                onClick={() => navigate("/expenses")}
                className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all text-rose-500 group"
              >
                <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus size={20} />
                </div>
                <span className="text-xs font-bold">Log Expense</span>
              </button>
            </div>
          </div>

          {/* Export Statements Card */}
          <div className="glass-card p-6 border border-slate-200/60">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Export Financial Statements</h4>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => exportToPDF(incomes, expenses, "2026-07")}
                className="flex-1 py-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-500 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-indigo-500/20"
              >
                <Download size={14} /> Download PDF Ledger
              </button>
              <button
                onClick={() => exportToExcel(incomes, expenses, "2026-07")}
                className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-emerald-500/20"
              >
                <FileSpreadsheet size={14} /> Export Excel Spreadsheet
              </button>
            </div>
          </div>

          {/* Recent Transactions List */}
          <div className="glass-card p-6 border border-slate-200/60">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 font-sans">Recent Ledger activity</h4>
              <button 
                onClick={() => navigate("/expenses")} 
                className="text-xs font-bold text-indigo-500 dark:text-cyan-400 hover:underline flex items-center gap-1"
              >
                View Ledger <ArrowRight size={12} />
              </button>
            </div>

            <div className="space-y-4">
              {recentTx.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No records stored yet. Use buttons above to log!
                </div>
              ) : (
                recentTx.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex justify-between items-center p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/35 rounded-xl border border-slate-100 dark:border-slate-800/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm shadow-sm ${
                        tx.type === "income" ? "bg-emerald-500/15" : "bg-slate-100 dark:bg-slate-850"
                      }`}>
                        {tx.category.split(" ")[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate text-slate-900 dark:text-slate-100">{tx.title}</p>
                        <span className="text-[10px] text-slate-400">{tx.date}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-extrabold ${tx.type === "income" ? "text-emerald-500" : "text-rose-500"}`}>
                        {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                      </p>
                      <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">{tx.type}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
export default Dashboard;

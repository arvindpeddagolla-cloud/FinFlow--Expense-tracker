import React, { useState, useEffect } from "react";
import { useFinance } from "../context/FinanceContext";
import { 
  Target, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  CheckCircle,
  HelpCircle,
  PiggyBank,
  TrendingDown
} from "lucide-react";

export const Budgets: React.FC = () => {
  const { budgets, expenses, incomes, saveBudget, totals } = useFinance();
  const currentMonthStr = "2026-07"; // Hardcoded to match our active workspace timeline

  const [monthlyLimit, setMonthlyLimit] = useState("");
  const [activeBudget, setActiveBudget] = useState<any>(null);

  // Category limits edit fields
  const [catLimits, setCatLimits] = useState<{ [cat: string]: string }>({});

  const categories = [
    "🍔 Food",
    "🚗 Transport",
    "🛒 Shopping",
    "🎬 Entertainment",
    "📚 Education",
    "🏥 Healthcare",
    "🏠 Rent",
    "✈ Travel",
    "💡 Utilities",
    "📱 Subscriptions",
    "📦 Others"
  ];

  useEffect(() => {
    // Find budget for current month
    const curBud = budgets.find(b => b.month === currentMonthStr);
    if (curBud) {
      setActiveBudget(curBud);
      setMonthlyLimit(curBud.monthlyBudget.toString());
      
      const limits: { [cat: string]: string } = {};
      categories.forEach(cat => {
        limits[cat] = curBud.categoryBudgets?.[cat]?.toString() || "";
      });
      setCatLimits(limits);
    } else {
      setActiveBudget(null);
      setMonthlyLimit("50000");
      setCatLimits({});
    }
  }, [budgets]);

  const handleSaveTotalBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(monthlyLimit);
    if (isNaN(limit) || limit <= 0) return;

    const categoryBudgets: { [cat: string]: number } = {};
    Object.keys(catLimits).forEach(cat => {
      const val = parseFloat(catLimits[cat]);
      if (!isNaN(val) && val > 0) {
        categoryBudgets[cat] = val;
      }
    });

    await saveBudget({
      id: activeBudget?.id,
      monthlyBudget: limit,
      month: currentMonthStr,
      categoryBudgets
    });
  };

  const handleCatLimitChange = (cat: string, value: string) => {
    setCatLimits(prev => ({
      ...prev,
      [cat]: value
    }));
  };

  // Calculations for current month
  const monthlyExpensesList = expenses.filter(e => e.date.startsWith(currentMonthStr));
  const totalExpenseVal = monthlyExpensesList.reduce((sum, e) => sum + e.amount, 0);

  const getCategorySpend = (cat: string) => {
    return monthlyExpensesList.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Budget Planner</h2>
        <p className="text-slate-400 text-xs font-semibold">Regulate category-wise thresholds to save faster and prevent overspending.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Set Limits Forms */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 border border-slate-200/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Configure Limits</h3>
            
            <form onSubmit={handleSaveTotalBudget} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Monthly Limit (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 50000"
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  className="glass-input"
                  required
                  min="1"
                />
              </div>

              {/* Category-wise Budgets */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block border-b border-slate-800/40 pb-2">Category Limits (Optional)</span>
                
                <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
                  {categories.map((cat, idx) => (
                    <div key={idx} className="flex items-center gap-3 justify-between">
                      <span className="text-xs font-semibold text-slate-500 truncate max-w-[120px]">{cat}</span>
                      <input
                        type="number"
                        placeholder="Limit"
                        value={catLimits[cat] || ""}
                        onChange={(e) => handleCatLimitChange(cat, e.target.value)}
                        className="glass-input py-1.5 px-3 max-w-[100px] text-xs"
                        min="0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-pink-500 text-white font-bold rounded-xl text-xs hover:brightness-110 shadow-lg shadow-indigo-600/20"
              >
                Apply Budget Configurations
              </button>
            </form>
          </div>
        </div>

        {/* Right: Progress bars and warnings */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Progress Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="glass-card p-5 border border-slate-200/50 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Total Spent</span>
                <h4 className="text-xl font-extrabold text-rose-500 mt-1">₹{totalExpenseVal.toLocaleString("en-IN")}</h4>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <TrendingDown size={20} />
              </div>
            </div>

            <div className="glass-card p-5 border border-slate-200/50 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Remaining Budget</span>
                <h4 className={`text-xl font-extrabold mt-1 ${
                  (totals.budget - totalExpenseVal) < 0 ? 'text-rose-500' : 'text-emerald-500'
                }`}>
                  ₹{(totals.budget - totalExpenseVal).toLocaleString("en-IN")}
                </h4>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <PiggyBank size={20} />
              </div>
            </div>

          </div>

          {/* Budget Progress Bars */}
          <div className="glass-card p-6 border border-slate-200/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Category Progress Rates</h3>
            
            <div className="space-y-6">
              
              {/* Overall Total Budget Progress */}
              <div className="space-y-2 pb-6 border-b border-slate-100 dark:border-slate-800/60">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-900 dark:text-slate-100 uppercase tracking-wider">Overall Monthly Budget</span>
                  <span>
                    ₹{totalExpenseVal.toLocaleString("en-IN")} / ₹{totals.budget.toLocaleString("en-IN")} ({Math.round(totals.budgetUsagePercent)}%)
                  </span>
                </div>
                <div className="h-3 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      totals.budgetUsagePercent >= 100 
                        ? 'bg-rose-500' 
                        : totals.budgetUsagePercent >= 80 
                        ? 'bg-amber-500' 
                        : 'bg-indigo-600 dark:bg-cyan-500'
                    }`}
                    style={{ width: `${Math.min(100, totals.budgetUsagePercent)}%` }}
                  ></div>
                </div>
              </div>

              {/* Individual Category Budgets progress */}
              {activeBudget?.categoryBudgets && Object.keys(activeBudget.categoryBudgets).length > 0 ? (
                Object.keys(activeBudget.categoryBudgets).map((cat, idx) => {
                  const limit = activeBudget.categoryBudgets[cat];
                  const spent = getCategorySpend(cat);
                  const percent = limit > 0 ? (spent / limit) * 100 : 0;
                  return (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold">{cat}</span>
                        <span className="text-slate-500 font-semibold">
                          ₹{spent.toLocaleString("en-IN")} / ₹{limit.toLocaleString("en-IN")} ({Math.round(percent)}%)
                        </span>
                      </div>
                      
                      {/* Progress line */}
                      <div className="h-2 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-700 ${
                            percent >= 100 ? 'bg-rose-500' : percent >= 80 ? 'bg-amber-500' : 'bg-slate-500 dark:bg-slate-300'
                          }`}
                          style={{ width: `${Math.min(100, percent)}%` }}
                        ></div>
                      </div>

                      {/* Exceeded Banners */}
                      {percent >= 100 ? (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-500">
                          <AlertTriangle size={12} /> Limit exceeded! Consider cost cuts in this category immediately.
                        </div>
                      ) : percent >= 80 ? (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-500">
                          <AlertTriangle size={12} /> Approaching category limit threshold.
                        </div>
                      ) : null}

                    </div>
                  );
                })
              ) : (
                <div className="py-6 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <HelpCircle size={24} className="text-slate-600" />
                  No category limits defined. Configure category budgets in the sidebar form to unlock granular tracking.
                </div>
              )}

            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
export default Budgets;

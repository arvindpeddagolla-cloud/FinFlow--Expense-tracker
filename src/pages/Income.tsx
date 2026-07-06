import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { Income as IncomeType } from "../services/db";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  X, 
  Calendar,
  Wallet,
  ArrowUpDown,
  Filter
} from "lucide-react";

export const Income: React.FC = () => {
  const { incomes, addIncome, updateIncome, deleteIncome } = useFinance();
  
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  
  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<IncomeType | null>(null);

  // Form Fields
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  const categories = [
    "Salary",
    "Freelancing",
    "Business",
    "Scholarship",
    "Investments",
    "Other"
  ];

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !amount || !date) return;
    
    await addIncome({
      source,
      amount: parseFloat(amount),
      date,
      notes
    });

    // Reset
    setSource("");
    setAmount("");
    setDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setAddModalOpen(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncome || !source || !amount || !date) return;

    await updateIncome({
      ...selectedIncome,
      source,
      amount: parseFloat(amount),
      date,
      notes
    });

    setEditModalOpen(false);
    setSelectedIncome(null);
  };

  const openEdit = (inc: IncomeType) => {
    setSelectedIncome(inc);
    setSource(inc.source);
    setAmount(inc.amount.toString());
    setDate(inc.date);
    setNotes(inc.notes);
    setEditModalOpen(true);
  };

  const getFilteredIncomes = () => {
    return incomes.filter(inc => {
      const matchSearch = inc.source.toLowerCase().includes(search.toLowerCase()) || 
        (inc.notes && inc.notes.toLowerCase().includes(search.toLowerCase()));
      
      const matchCategory = categoryFilter === "All" || inc.source === categoryFilter || 
        (categoryFilter === "Other" && !categories.slice(0, 5).includes(inc.source));
      
      return matchSearch && matchCategory;
    });
  };

  const filteredIncomes = getFilteredIncomes();
  const totalIncomeValue = filteredIncomes.reduce((acc, inc) => acc + inc.amount, 0);

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Income Portfolio</h2>
          <p className="text-slate-400 text-xs font-semibold">Log, search, and audit your incoming salary and investments.</p>
        </div>
        <button
          onClick={() => {
            setSource("");
            setAmount("");
            setDate(new Date().toISOString().split("T")[0]);
            setNotes("");
            setAddModalOpen(true);
          }}
          className="glass-btn glass-btn-primary text-xs"
        >
          <Plus size={16} /> Record Income
        </button>
      </div>

      {/* Aggregate Balance & Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Aggregated Total Card */}
        <div className="lg:col-span-1 glass-card p-6 border border-emerald-500/10 bg-emerald-500/[0.02]">
          <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500">Aggregated Income</span>
          <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            ₹{totalIncomeValue.toLocaleString("en-IN")}
          </h3>
          <p className="text-[11px] text-slate-400 mt-2">Sum of {filteredIncomes.length} incoming records.</p>
        </div>

        {/* Filters Panel */}
        <div className="lg:col-span-3 glass-card p-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Search source or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-9"
            />
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative w-full sm:w-48">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Filter size={14} />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="glass-input pl-9 appearance-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                {categories.map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

      </div>

      {/* Incomes Data List */}
      <div className="glass-card border border-slate-200/60 overflow-hidden">
        {filteredIncomes.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            No matching income records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-slate-950/20 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-200/50 dark:border-slate-800/40">
                  <th className="px-6 py-4">Source Category</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Notes</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredIncomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100">{inc.source}</td>
                    <td className="px-6 py-4 font-extrabold text-emerald-500">₹{inc.amount.toLocaleString("en-IN")}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{inc.date}</td>
                    <td className="px-6 py-4 text-slate-400 truncate max-w-xs">{inc.notes || "—"}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => openEdit(inc)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          onClick={() => deleteIncome(inc.id || "")}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal - Add Income */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-card p-6 shadow-2xl relative">
            <button 
              onClick={() => setAddModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold mb-6">Record Income</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Income Category</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="glass-input cursor-pointer"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="glass-input"
                  required
                  min="0"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Receipt Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Notes / Remarks</label>
                <textarea
                  placeholder="Additional description..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="glass-input min-h-[80px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl text-xs hover:brightness-105"
              >
                Log Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Edit Income */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-card p-6 shadow-2xl relative">
            <button 
              onClick={() => {
                setEditModalOpen(false);
                setSelectedIncome(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold mb-6">Modify Record</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Category</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="glass-input cursor-pointer"
                  required
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="glass-input"
                  required
                  min="0"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="glass-input min-h-[80px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl text-xs hover:brightness-105"
              >
                Update Record
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Income;

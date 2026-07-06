import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { Expense as ExpenseType } from "../services/db";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  X, 
  Calendar,
  CreditCard,
  Upload,
  Filter,
  Image as ImageIcon
} from "lucide-react";

export const Expenses: React.FC = () => {
  const { expenses, addExpense, updateExpense, deleteExpense } = useFinance();
  
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState(""); // YYYY-MM
  
  // Custom Category List
  const [categories, setCategories] = useState([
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
  ]);
  const [newCustomCategory, setNewCustomCategory] = useState("");
  const [customCatOpen, setCustomCatOpen] = useState(false);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseType | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [receiptLoading, setReceiptLoading] = useState(false);

  const paymentMethods = ["UPI", "Credit Card", "Debit Card", "Net Banking", "Cash", "Auto Debit"];

  // Mock receipt upload
  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setReceiptLoading(true);
    
    // Simulate upload delay
    setTimeout(() => {
      // Pick a random mock receipt photo
      const receipts = [
        "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600&auto=format&fit=crop"
      ];
      const selected = receipts[Math.floor(Math.random() * receipts.length)];
      setReceiptUrl(selected);
      setReceiptLoading(false);
    }, 1000);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !category || !date) return;

    await addExpense({
      title,
      amount: parseFloat(amount),
      category,
      date,
      description,
      paymentMethod,
      receiptUrl
    });

    // Reset
    setTitle("");
    setAmount("");
    setCategory("");
    setDate(new Date().toISOString().split("T")[0]);
    setDescription("");
    setPaymentMethod("UPI");
    setReceiptUrl("");
    setAddModalOpen(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExpense || !title || !amount || !category || !date) return;

    await updateExpense({
      ...selectedExpense,
      title,
      amount: parseFloat(amount),
      category,
      date,
      description,
      paymentMethod,
      receiptUrl
    });

    setEditModalOpen(false);
    setSelectedExpense(null);
  };

  const openEdit = (exp: ExpenseType) => {
    setSelectedExpense(exp);
    setTitle(exp.title);
    setAmount(exp.amount.toString());
    setCategory(exp.category);
    setDate(exp.date);
    setDescription(exp.description);
    setPaymentMethod(exp.paymentMethod);
    setReceiptUrl(exp.receiptUrl || "");
    setEditModalOpen(true);
  };

  const handleAddCustomCategory = () => {
    if (!newCustomCategory.trim()) return;
    setCategories(prev => [...prev, newCustomCategory]);
    setCategory(newCustomCategory);
    setNewCustomCategory("");
    setCustomCatOpen(false);
  };

  const getFilteredExpenses = () => {
    return expenses.filter(exp => {
      const matchSearch = exp.title.toLowerCase().includes(search.toLowerCase()) || 
        (exp.description && exp.description.toLowerCase().includes(search.toLowerCase()));
      
      const matchCategory = categoryFilter === "All" || exp.category === categoryFilter;
      const matchDate = !dateFilter || exp.date.startsWith(dateFilter);
      
      return matchSearch && matchCategory && matchDate;
    });
  };

  const filteredExpenses = getFilteredExpenses();
  const totalExpenseValue = filteredExpenses.reduce((acc, exp) => acc + exp.amount, 0);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Ledger Expenses</h2>
          <p className="text-slate-400 text-xs font-semibold">Track, query, and verify your day-to-day expenditures.</p>
        </div>
        <button
          onClick={() => {
            setTitle("");
            setAmount("");
            setCategory("");
            setDate(new Date().toISOString().split("T")[0]);
            setDescription("");
            setPaymentMethod("UPI");
            setReceiptUrl("");
            setAddModalOpen(true);
          }}
          className="glass-btn glass-btn-primary text-xs"
        >
          <Plus size={16} /> Log Expense
        </button>
      </div>

      {/* Aggregate Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Total Expense card */}
        <div className="lg:col-span-1 glass-card p-6 border border-rose-500/10 bg-rose-500/[0.02]">
          <span className="text-[10px] uppercase font-bold tracking-widest text-rose-500">Aggregated Spend</span>
          <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            ₹{totalExpenseValue.toLocaleString("en-IN")}
          </h3>
          <p className="text-[11px] text-slate-400 mt-2">Sum of {filteredExpenses.length} transactions.</p>
        </div>

        {/* Filter Toolbar */}
        <div className="lg:col-span-3 glass-card p-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-60">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Search ledger..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-9"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            {/* Category Filter */}
            <div className="relative w-full sm:w-44">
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

            {/* Date filter */}
            <div className="relative w-full sm:w-40">
              <input
                type="month"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Expenses Ledger Table */}
      <div className="glass-card border border-slate-200/60 overflow-hidden">
        {filteredExpenses.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            No matching expenses logged yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 dark:bg-slate-950/20 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-200/50 dark:border-slate-800/40">
                  <th className="px-6 py-4">Expense Item</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Receipt</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{exp.title}</p>
                      <span className="text-[10px] text-slate-400 truncate max-w-xs block">{exp.description || "No remarks"}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-extrabold text-rose-500">-₹{exp.amount.toLocaleString("en-IN")}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{exp.date}</td>
                    <td className="px-6 py-4 font-semibold text-slate-500">{exp.paymentMethod}</td>
                    <td className="px-6 py-4">
                      {exp.receiptUrl ? (
                        <a 
                          href={exp.receiptUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-500 dark:text-cyan-400 hover:underline"
                        >
                          <ImageIcon size={12} /> View File
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => openEdit(exp)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          onClick={() => deleteExpense(exp.id || "")}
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

      {/* Modal - Add Expense */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-card p-6 shadow-2xl relative">
            <button 
              onClick={() => setAddModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold mb-6">Log Expense</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Expense Title</label>
                <input
                  type="text"
                  placeholder="e.g. Pizza dinner"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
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
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Category</label>
                  <button
                    type="button"
                    onClick={() => setCustomCatOpen(!customCatOpen)}
                    className="text-[10px] font-bold text-indigo-500 dark:text-cyan-400 hover:underline"
                  >
                    + Custom Category
                  </button>
                </div>
                {customCatOpen ? (
                  <div className="flex gap-2 animate-float-slow">
                    <input
                      type="text"
                      placeholder="🎨 Category Name"
                      value={newCustomCategory}
                      onChange={(e) => setNewCustomCategory(e.target.value)}
                      className="glass-input py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomCategory}
                      className="px-3 bg-indigo-600 text-white dark:bg-cyan-500 dark:text-slate-950 rounded-xl text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="glass-input cursor-pointer"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="glass-input cursor-pointer"
                >
                  {paymentMethods.map((method, idx) => (
                    <option key={idx} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Description / Memo</label>
                <textarea
                  placeholder="Notes on purchase..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="glass-input min-h-[60px]"
                />
              </div>

              {/* Receipt File Upload */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Upload Receipt</label>
                <div className="flex items-center gap-4">
                  <label className="flex-1 border border-dashed border-slate-700 hover:border-cyan-500 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-900/10 transition-colors">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleReceiptUpload} 
                      className="hidden" 
                    />
                    <Upload size={16} className="text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-400">
                      {receiptLoading ? "Uploading file..." : receiptUrl ? "✓ File uploaded" : "Choose image file"}
                    </span>
                  </label>
                  {receiptUrl && (
                    <img 
                      src={receiptUrl} 
                      alt="Thumbnail" 
                      className="w-12 h-12 rounded-lg object-cover border border-slate-800"
                    />
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={receiptLoading}
                className="w-full py-3 bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-bold rounded-xl text-xs hover:brightness-105"
              >
                Log Transaction
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Edit Expense */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-card p-6 shadow-2xl relative">
            <button 
              onClick={() => {
                setEditModalOpen(false);
                setSelectedExpense(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X size={18} />
            </button>
            <h3 className="text-xl font-bold mb-6">Modify Expense</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Expense Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="glass-input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Amount (₹)</label>
                  <input
                    type="number"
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
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="glass-input cursor-pointer"
                  required
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="glass-input cursor-pointer"
                >
                  {paymentMethods.map((method, idx) => (
                    <option key={idx} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="glass-input min-h-[60px]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Receipt Image</label>
                <div className="flex items-center gap-4">
                  <label className="flex-1 border border-dashed border-slate-700 hover:border-cyan-500 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-900/10 transition-colors">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleReceiptUpload} 
                      className="hidden" 
                    />
                    <Upload size={16} className="text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-400">
                      {receiptLoading ? "Uploading..." : receiptUrl ? "✓ Replace receipt" : "Change image file"}
                    </span>
                  </label>
                  {receiptUrl && (
                    <img 
                      src={receiptUrl} 
                      alt="Thumbnail" 
                      className="w-12 h-12 rounded-lg object-cover border border-slate-800"
                    />
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={receiptLoading}
                className="w-full py-3 bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-bold rounded-xl text-xs hover:brightness-105"
              >
                Update Transaction
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Expenses;

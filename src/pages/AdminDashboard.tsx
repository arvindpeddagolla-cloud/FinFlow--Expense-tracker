import React, { useState, useEffect } from "react";
import { dbService, UserProfile } from "../services/db";
import { 
  Users, 
  Activity, 
  TrendingUp, 
  ShieldAlert, 
  Trash2, 
  Search, 
  FolderEdit, 
  Database,
  CheckCircle,
  FileSpreadsheet
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    activeUsers: 0,
    totalTransactions: 0,
    totalRevenue: 0,
    usersList: []
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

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
  const [newCat, setNewCat] = useState("");

  const loadStats = async () => {
    setLoading(true);
    const data = await dbService.getAdminStats();
    setStats(data);
    setLoading(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const nextRole = currentRole === "admin" ? "user" : "admin";
    await dbService.updateProfile(userId, { role: nextRole });
    setSuccessMsg(`User role updated to ${nextRole}!`);
    loadStats();
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      // In mock we remove profile session keys
      localStorage.removeItem(`finflow_profile_${userId}`);
      localStorage.removeItem(`finflow_seeded_${userId}`);
      setSuccessMsg("User deleted successfully!");
      loadStats();
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const handleAddCategory = () => {
    if (!newCat.trim()) return;
    setCategories(prev => [...prev, newCat]);
    setNewCat("");
    setSuccessMsg("Category added successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleDeleteCategory = (cat: string) => {
    setCategories(prev => prev.filter(c => c !== cat));
    setSuccessMsg("Category deleted successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleClearCache = () => {
    if (window.confirm("Clear all localStorage caches and reload dummy seed data?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const getFilteredUsers = () => {
    return stats.usersList.filter((u: UserProfile) => 
      u.name.toLowerCase().includes(search.toLowerCase()) || 
      u.email.toLowerCase().includes(search.toLowerCase())
    );
  };

  const filteredUsers = getFilteredUsers();

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Admin Console</h2>
          <p className="text-slate-400 text-xs font-semibold">Monitor global system metrics, clean local caches, and audit user permissions.</p>
        </div>
        <button
          onClick={handleClearCache}
          className="px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-xl text-xs font-bold flex items-center gap-1.5"
        >
          <Database size={14} /> Clear Cache / Reset Demo
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl animate-float-slow">
          ✓ {successMsg}
        </div>
      )}

      {/* Stats Counter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Users */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/50">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Total Accounts</span>
            <h4 className="text-2xl font-extrabold">{loading ? "..." : stats.totalUsers}</h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <Users size={20} />
          </div>
        </div>

        {/* Active Session Users */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/50">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Active Sessions</span>
            <h4 className="text-2xl font-extrabold">{loading ? "..." : stats.activeUsers}</h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <Activity size={20} />
          </div>
        </div>

        {/* Total Transactions */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/50">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Transaction Logs</span>
            <h4 className="text-2xl font-extrabold">{loading ? "..." : stats.totalTransactions}</h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Aggregate Revenue */}
        <div className="glass-card p-6 flex items-center justify-between border border-slate-200/50">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Aggregated Wealth</span>
            <h4 className="text-2xl font-extrabold">₹{loading ? "..." : stats.totalRevenue.toLocaleString("en-IN")}</h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Activity size={20} />
          </div>
        </div>

      </div>

      {/* Main Grid: User Accounts vs Category Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* User Accounts Management list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 border border-slate-200/60">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">User Accounts Directory</h3>
              <div className="relative w-48 sm:w-60">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Search size={14} />
                </div>
                <input
                  type="text"
                  placeholder="Search user profile..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="glass-input pl-8 py-1.5 text-xs"
                />
              </div>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-500 text-xs">Fetching telemetry statistics...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-slate-455 text-xs">No matching user accounts.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100/50 dark:bg-slate-950/20 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-200/50 dark:border-slate-800/40">
                      <th className="px-4 py-3">Profile Info</th>
                      <th className="px-4 py-3">Created Date</th>
                      <th className="px-4 py-3">Permission Role</th>
                      <th className="px-4 py-3 text-right">Settings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                    {filteredUsers.map((u: UserProfile) => (
                      <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={u.photo} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-slate-100">{u.name}</p>
                              <span className="text-[10px] text-slate-400">{u.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}>
                            {u.role || 'user'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleRole(u.id, u.role || 'user')}
                              className="text-[10px] font-bold text-indigo-500 hover:underline"
                            >
                              Toggle Role
                            </button>
                            {u.id !== "admin-demo-id" && (
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Global Category management */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 border border-slate-200/60 flex flex-col h-[500px]">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
              <FolderEdit size={16} /> Category Management
            </h3>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="➕ Add Category"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                className="glass-input py-2 text-xs"
              />
              <button
                onClick={handleAddCategory}
                className="px-4 bg-indigo-600 dark:bg-cyan-500 text-white dark:text-slate-950 font-bold rounded-xl text-xs"
              >
                Add
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {categories.map((cat, idx) => (
                <div key={idx} className="flex justify-between items-center p-2.5 bg-slate-100/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/40 rounded-xl">
                  <span className="text-xs font-semibold">{cat}</span>
                  <button 
                    onClick={() => handleDeleteCategory(cat)}
                    className="text-slate-500 hover:text-rose-500"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
export default AdminDashboard;

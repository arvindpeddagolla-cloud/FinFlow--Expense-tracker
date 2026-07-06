import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { 
  LayoutDashboard, 
  TrendingDown, 
  TrendingUp, 
  Target, 
  PieChart, 
  Sparkles, 
  Trophy, 
  Settings, 
  ShieldAlert, 
  Bell, 
  Search, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Coins,
  ChevronRight,
  CheckCircle2,
  Trash2
} from "lucide-react";

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, logout, isAdmin } = useAuth();
  const { 
    notifications, 
    markNotificationRead, 
    clearAllNotifications, 
    unlockedBadge, 
    setUnlockedBadge,
    incomes,
    expenses
  } = useFinance();
  
  const location = useLocation();
  const navigate = useNavigate();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true); // Default dark
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ type: 'income' | 'expense', id: string, title: string, amount: number, date: string }[]>([]);

  // Theme Sync
  useEffect(() => {
    const isDark = localStorage.getItem("finflow_theme") !== "light";
    setDarkMode(isDark);
    if (isDark) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.body.classList.add("dark");
      localStorage.setItem("finflow_theme", "dark");
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem("finflow_theme", "light");
    }
  };

  // Global Search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const query = searchQuery.toLowerCase();
    
    const matchedIncomes = incomes
      .filter(inc => inc.source.toLowerCase().includes(query) || (inc.notes && inc.notes.toLowerCase().includes(query)))
      .map(inc => ({
        type: 'income' as const,
        id: inc.id || "",
        title: inc.source,
        amount: inc.amount,
        date: inc.date
      }));

    const matchedExpenses = expenses
      .filter(exp => exp.title.toLowerCase().includes(query) || (exp.description && exp.description.toLowerCase().includes(query)))
      .map(exp => ({
        type: 'expense' as const,
        id: exp.id || "",
        title: exp.title,
        amount: exp.amount,
        date: exp.date
      }));

    setSearchResults([...matchedIncomes, ...matchedExpenses].slice(0, 5));
  }, [searchQuery, incomes, expenses]);

  const handleSearchResultClick = (type: 'income' | 'expense') => {
    setSearchQuery("");
    setSearchResults([]);
    if (type === 'income') {
      navigate("/income");
    } else {
      navigate("/expenses");
    }
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Income", path: "/income", icon: TrendingUp },
    { name: "Expenses", path: "/expenses", icon: TrendingDown },
    { name: "Budgets", path: "/budgets", icon: Target },
    { name: "Analytics", path: "/analytics", icon: PieChart },
    { name: "AI Advisor", path: "/ai-advisor", icon: Sparkles },
    { name: "Gamification", path: "/gamification", icon: Trophy },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC] dark:bg-[#070A13] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 fixed inset-y-0 left-0 bg-white/60 dark:bg-slate-900/40 backdrop-blur-lg border-r border-slate-200/50 dark:border-slate-800/40 z-30">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 dark:from-cyan-400 dark:to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 dark:shadow-cyan-500/20">
            <span className="font-extrabold text-white text-xl">FF</span>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300">FinFlow</h1>
            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-cyan-400">AI Wealth</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  active 
                    ? "bg-indigo-600/10 text-indigo-600 border-l-4 border-indigo-600 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-400" 
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/20"
                }`}
              >
                <Icon size={18} className={active ? "text-indigo-600 dark:text-cyan-400" : ""} />
                {item.name}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                location.pathname === "/admin" 
                  ? "bg-rose-500/10 text-rose-500 border-l-4 border-rose-500" 
                  : "text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 dark:hover:bg-rose-950/20"
              }`}
            >
              <ShieldAlert size={18} />
              Admin Panel
            </Link>
          )}
        </nav>

        {/* Profile Card & Logout */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/40">
          <div className="flex items-center gap-3 p-2 bg-slate-100/50 dark:bg-slate-950/20 rounded-xl mb-3">
            <img 
              src={profile?.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{profile?.name || "John Doe"}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{profile?.email}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-rose-500/10 hover:text-rose-500 dark:hover:bg-rose-950/20 dark:border-slate-800 transition-all duration-200 text-slate-500 font-semibold text-sm"
          >
            <LogOut size={16} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        
        {/* Top Header */}
        <header className="sticky top-0 bg-[#F8FAFC]/80 dark:bg-[#070A13]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/40 px-6 py-4 flex items-center justify-between z-20">
          
          {/* Mobile Hamburguer */}
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:brightness-95"
          >
            <Menu size={20} />
          </button>

          {/* Search Bar - Global */}
          <div className="relative hidden sm:block w-72">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-600">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Search income, expenses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100/70 border border-slate-200 dark:bg-slate-900/40 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 dark:focus:ring-cyan-500/30 text-sm"
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden">
                {searchResults.map(res => (
                  <div 
                    key={res.id} 
                    onClick={() => handleSearchResultClick(res.type)}
                    className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer flex items-center justify-between border-b border-slate-100 dark:border-slate-800 last:border-0"
                  >
                    <div>
                      <p className="text-xs font-semibold">{res.title}</p>
                      <span className="text-[10px] text-slate-400">{res.date}</span>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold ${res.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {res.type === 'income' ? '+' : '-'}₹{res.amount.toLocaleString('en-IN')}
                      </span>
                      <p className="text-[9px] uppercase tracking-wider text-slate-400">{res.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats & Toggles */}
          <div className="flex items-center gap-4">
            
            {/* Reward Points Badge */}
            <div 
              onClick={() => navigate("/gamification")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 hover:scale-105 transition-all duration-200 cursor-pointer shadow-sm"
            >
              <Coins size={14} className="text-amber-500 animate-pulse" />
              <span className="text-xs font-bold text-amber-500">{profile?.points || 0} pts</span>
            </div>

            {/* Dark Mode Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:brightness-95 text-slate-500 dark:text-slate-400"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notification Center Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setProfileDropdownOpen(false);
                }}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:brightness-95 text-slate-500 dark:text-slate-400 relative"
              >
                <Bell size={16} />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
                )}
              </button>

              {/* Notification Dropdown List */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3.5 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="font-bold text-sm">Notifications ({unreadNotifications.length})</span>
                    {notifications.length > 0 && (
                      <button 
                        onClick={clearAllNotifications}
                        className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Clear
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 dark:text-slate-500 text-xs">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          className={`p-4 flex gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all ${
                            !notif.read ? 'bg-indigo-500/[0.02] dark:bg-cyan-500/[0.02]' : ''
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                              <p className={`text-xs font-bold truncate ${
                                !notif.read ? 'text-indigo-600 dark:text-cyan-400' : ''
                              }`}>{notif.title}</p>
                              {!notif.read && (
                                <button 
                                  onClick={() => markNotificationRead(notif.id || "")}
                                  className="text-[10px] text-slate-400 hover:text-indigo-500"
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{notif.message}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown avatar */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileDropdownOpen(!profileDropdownOpen);
                  setNotifDropdownOpen(false);
                }}
                className="flex items-center gap-2 focus:outline-none"
              >
                <img 
                  src={profile?.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"} 
                  alt="Avatar" 
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 py-1 overflow-hidden">
                  <Link 
                    to="/settings" 
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Settings size={14} /> Profile Settings
                  </Link>
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left text-rose-500 hover:bg-rose-500/10"
                  >
                    <LogOut size={14} /> Log Out
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Dynamic page contents wrapper */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Navigation Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
          <div className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-900 p-6 z-50">
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400"
            >
              <X size={18} />
            </button>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 dark:from-cyan-400 dark:to-indigo-600 flex items-center justify-center">
                <span className="font-extrabold text-white text-xl">FF</span>
              </div>
              <div>
                <h1 className="font-bold text-lg">FinFlow</h1>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-cyan-400">AI Wealth</span>
              </div>
            </div>
            
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                      active 
                        ? "bg-indigo-600/10 text-indigo-600 dark:bg-cyan-500/10 dark:text-cyan-400 border-l-4 border-indigo-600 dark:border-cyan-400" 
                        : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
                    }`}
                  >
                    <Icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                    location.pathname === "/admin" 
                      ? "bg-rose-500/10 text-rose-500 border-l-4 border-rose-500" 
                      : "text-slate-400 hover:bg-rose-500/5"
                  }`}
                >
                  <ShieldAlert size={18} />
                  Admin Panel
                </Link>
              )}
            </nav>

            <button 
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="mt-auto w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-500 hover:bg-rose-500/10 font-bold"
            >
              <LogOut size={16} /> Log Out
            </button>
          </div>
        </div>
      )}

      {/* Gamification Badge Unlocked Popup Overlay */}
      {unlockedBadge && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-card p-8 border border-amber-500/30 text-center shadow-2xl relative overflow-hidden shimmer-wrapper animate-float-1">
            <div className="absolute top-2 right-2">
              <button 
                onClick={() => setUnlockedBadge(null)}
                className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-yellow-300 flex items-center justify-center text-4xl shadow-xl shadow-amber-500/20 mb-6 border-2 border-white/20">
              {unlockedBadge.split(" ")[0]}
            </div>

            <span className="text-[10px] uppercase font-bold tracking-widest text-amber-500">Badge Earned!</span>
            <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">{unlockedBadge.split(" ").slice(1).join(" ")}</h3>
            
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 leading-relaxed">
              Awesome financial intelligence! You unlocked this achievement and earned <span className="font-bold text-amber-500">+150 FinFlow points</span>. Keep optimizing your savings streak to collect more!
            </p>

            <div className="mt-8 flex gap-3">
              <button 
                onClick={() => {
                  setUnlockedBadge(null);
                  navigate("/gamification");
                }}
                className="flex-1 glass-btn glass-btn-secondary text-xs"
              >
                View Achievements
              </button>
              <button 
                onClick={() => setUnlockedBadge(null)}
                className="flex-1 glass-btn glass-btn-primary text-xs"
              >
                Awesome!
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default Layout;

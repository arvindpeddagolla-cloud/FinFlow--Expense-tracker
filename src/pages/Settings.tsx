import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  User, 
  Bell, 
  Globe, 
  ShieldCheck, 
  Coins, 
  CheckCircle,
  Eye,
  EyeOff
} from "lucide-react";

export const Settings: React.FC = () => {
  const { profile, updateUserProfile, changePassword } = useAuth();
  
  // Profile settings states
  const [name, setName] = useState(profile?.name || "");
  const [photo, setPhoto] = useState(profile?.photo || "");
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Security password states
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState(false);
  const [pwdError, setPwdError] = useState("");

  // Preference states
  const [language, setLanguage] = useState("English");
  const [currency, setCurrency] = useState("INR");
  const [notifBudget, setNotifBudget] = useState(true);
  const [notifAI, setNotifAI] = useState(true);
  const [notifWeekly, setNotifWeekly] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(false);
    try {
      await updateUserProfile(name, photo);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {}
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSuccess(false);
    setPwdError("");

    if (password !== confirmPassword) {
      setPwdError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setPwdError("Password must be at least 6 characters.");
      return;
    }

    try {
      await changePassword(password);
      setPwdSuccess(true);
      setPassword("");
      setConfirmPassword("");
      setTimeout(() => setPwdSuccess(false), 3000);
    } catch (err: any) {
      setPwdError(err.message || "Failed to modify password.");
    }
  };

  return (
    <div className="space-y-8 animate-float-slow">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">System Settings</h2>
        <p className="text-slate-400 text-xs font-semibold">Customize security protocols, alert configurations, profile photos, and languages.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Profile & Security settings */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* User profile fields */}
          <div className="glass-card p-6 border border-slate-200/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
              <User size={16} /> Profile Information
            </h3>

            {profileSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                ✓ Profile updated successfully!
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="glass-input text-xs"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Avatar Image URL</label>
                  <input
                    type="text"
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    className="glass-input text-xs"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 text-white dark:bg-cyan-500 dark:text-slate-950 rounded-xl text-xs font-bold hover:brightness-105"
              >
                Save Profile Changes
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="glass-card p-6 border border-slate-200/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
              <ShieldCheck size={16} /> Security Credentials
            </h3>

            {pwdError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold">
                {pwdError}
              </div>
            )}

            {pwdSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                ✓ Password updated successfully!
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="glass-input text-xs pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="glass-input text-xs"
                    required
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 text-white dark:bg-cyan-500 dark:text-slate-950 rounded-xl text-xs font-bold hover:brightness-105"
              >
                Modify Password
              </button>
            </form>
          </div>

        </div>

        {/* Right Col: Preferences */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* System Preferences */}
          <div className="glass-card p-6 border border-slate-200/60 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Globe size={16} /> Regional & Preferences
            </h3>

            {/* Currency settings */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                <Coins size={12} /> Default Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="glass-input text-xs cursor-pointer"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            {/* Language preferences */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
                <Globe size={12} /> Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="glass-input text-xs cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish (Español)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </select>
            </div>

            {/* Notification checkboxes */}
            <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-800/40">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                <Bell size={12} /> Alert Configurations
              </span>
              
              <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifBudget}
                  onChange={(e) => setNotifBudget(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-indigo-500 bg-slate-950 focus:ring-indigo-500/20"
                />
                Budget Limit Notices
              </label>

              <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifAI}
                  onChange={(e) => setNotifAI(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-indigo-500 bg-slate-950 focus:ring-indigo-500/20"
                />
                AI Recommendations Alerts
              </label>

              <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifWeekly}
                  onChange={(e) => setNotifWeekly(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-indigo-500 bg-slate-950 focus:ring-indigo-500/20"
                />
                Weekly Wealth Reports
              </label>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
export default Settings;

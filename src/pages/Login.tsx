import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await login(email, password, rememberMe);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to log in. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const autofillCredentials = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
  };

  return (
    <div className="min-h-screen bg-[#070A13] flex items-center justify-center p-6 relative overflow-hidden text-slate-200">
      
      {/* Background ambient lighting */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="max-w-md w-full relative z-10 space-y-8">
        
        {/* Logo */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-indigo-600 flex items-center justify-center mx-auto shadow-lg shadow-cyan-500/20 mb-4">
            <span className="font-extrabold text-slate-950 text-2xl">FF</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">Welcome Back</h2>
          <p className="text-slate-400 text-sm mt-2">Access your premium wealth advisory dashboard.</p>
        </div>

        {/* Card Panel */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/40 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 text-slate-200 placeholder-slate-650 text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
                <Link to="/forgot-password" className="text-xs font-bold text-cyan-400 hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 bg-slate-950/40 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 text-slate-200 placeholder-slate-650 text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me Toggle */}
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-800 text-cyan-500 bg-slate-950 focus:ring-cyan-500/30"
              />
              <label htmlFor="remember-me" className="ml-2.5 text-xs text-slate-400 font-semibold cursor-pointer">
                Remember my session
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-indigo-500 hover:brightness-105 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 text-sm"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  Log In to Dashboard <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Quick Sandbox Logins */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 space-y-3">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block text-center">Fast Sandbox Logins</span>
            <div className="flex gap-3">
              <button
                onClick={() => autofillCredentials("demo@finflow.com")}
                className="flex-1 py-2 px-3 bg-slate-950/60 border border-slate-800 hover:border-cyan-500/30 rounded-xl text-[11px] font-semibold text-slate-300 transition-all"
              >
                Demo User
              </button>
              <button
                onClick={() => autofillCredentials("admin@finflow.com")}
                className="flex-1 py-2 px-3 bg-slate-950/60 border border-slate-800 hover:border-rose-500/30 rounded-xl text-[11px] font-semibold text-slate-300 transition-all"
              >
                Administrator
              </button>
            </div>
          </div>
        </div>

        {/* Footer signup link */}
        <p className="text-center text-xs text-slate-400 font-semibold">
          Don't have an account? <Link to="/signup" className="text-cyan-400 hover:underline">Create account</Link>
        </p>

      </div>
    </div>
  );
};
export default Login;

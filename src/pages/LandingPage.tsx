import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  TrendingUp, 
  Target, 
  ShieldCheck, 
  BrainCircuit, 
  ArrowRight, 
  Play, 
  Plus, 
  Minus,
  Star,
  Layers,
  ChevronDown
} from "lucide-react";

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  
  // Counters states
  const [usersCount, setUsersCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [reportsCount, setReportsCount] = useState(0);

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  useEffect(() => {
    // Animate stats counters
    const interval = setInterval(() => {
      setUsersCount(prev => (prev < 12450 ? prev + 150 : 12450));
      setSavedCount(prev => (prev < 92 ? prev + 1 : 92));
      setReportsCount(prev => (prev < 8420 ? prev + 110 : 8420));
    }, 20);

    return () => clearInterval(interval);
  }, []);

  const features = [
    { title: "Expense Tracking", desc: "Easily monitor your day-to-day spending with clean labels, custom tags, and digital receipt storage.", icon: TrendingUp, color: "from-blue-500 to-indigo-500" },
    { title: "Budget Planning", desc: "Set monthly goals by categories and receive real-time alerts before you cross spending limits.", icon: Target, color: "from-cyan-500 to-emerald-500" },
    { title: "AI Insights", desc: "FinFlow AI analyzes your data, predicts future expenses, and flags unusual subscriptions.", icon: BrainCircuit, color: "from-purple-500 to-pink-500" },
    { title: "Security & Encryption", desc: "Industry-standard cryptographic protocols ensuring your transaction records stay private.", icon: ShieldCheck, color: "from-amber-500 to-orange-500" },
  ];

  const testimonials = [
    { name: "Sarah Jenkins", role: "Freelance Designer", quote: "FinFlow changed how I budget. The AI recommendation detected that I was spending 40% more on subscriptions than I realized. I saved ₹8,000 in my first month!", photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=256&auto=format&fit=crop" },
    { name: "Arjun Mehta", role: "Product Manager", quote: "The gamification streaks keep me motivated to save. Reaching my first ₹50k savings goal felt like winning a trophy. Absolutely premium design!", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&auto=format&fit=crop" },
    { name: "Elena Rostova", role: "Business Consultant", quote: "Being able to download instant PDF reports and Excel summaries saves me hours of accounting. The health score breakdown is extremely accurate.", photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop" }
  ];

  const faqs = [
    { q: "Is my personal financial data secure?", a: "Yes. FinFlow uses highly secure standard hashing algorithms and Google Firebase database rules, ensuring only you can read or write your financial data." },
    { q: "How does the AI advisor give advice?", a: "FinFlow AI runs local heuristic heuristics on your income-to-expense ratios, category limits, and historical trends to formulate cost cutting suggestions." },
    { q: "Can I manage different custom categories?", a: "Absolutely! FinFlow supports custom category creation. Add any category like 'Gaming' or 'Gifts' to tailor your budget." },
    { q: "How are the gamification rewards earned?", a: "By adding records consistently, completing monthly budget cycles without overspending, and sustaining savings streaks, you receive Points and unlock special Badges!" }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden">
      
      {/* Background Ambient Lights */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px] dark:bg-cyan-500/10 animate-float-1 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-pink-500/10 blur-[130px] dark:bg-purple-500/5 animate-float-2 pointer-events-none"></div>

      {/* Landing Navbar */}
      <header className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 dark:from-cyan-400 dark:to-indigo-600 flex items-center justify-center shadow-lg">
            <span className="font-extrabold text-white text-xl">FF</span>
          </div>
          <h1 className="font-bold text-xl tracking-wide">FinFlow</h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate("/login")}
            className="px-4 py-2 font-semibold text-sm hover:text-indigo-600 dark:hover:text-cyan-400 transition-all"
          >
            Sign In
          </button>
          <button 
            onClick={() => navigate("/signup")}
            className="px-5 py-2.5 bg-indigo-600 dark:bg-cyan-500 text-white dark:text-slate-950 font-bold rounded-xl text-sm shadow-md hover:scale-105 transition-all"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 grid md:grid-cols-2 gap-12 items-center relative z-10">
        <div className="space-y-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-600/10 dark:bg-cyan-500/10 border border-indigo-500/20 dark:border-cyan-500/20 text-xs font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-widest animate-pulse">
            <BrainCircuit size={12} /> Powered by FinFlow AI
          </span>
          <h2 className="text-4xl md:text-6xl font-extrabold leading-tight">
            Take Control of Your Money with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 dark:from-cyan-400 dark:to-indigo-500">FinFlow AI</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed max-w-xl">
            Track expenses, manage budgets, analyze spending, and achieve your financial goals with AI-powered insights. A luxurious experience tailored for smart wealth management.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => navigate("/signup")}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white dark:from-cyan-400 dark:to-indigo-500 dark:text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.03] shadow-lg shadow-indigo-600/25 dark:shadow-cyan-400/25 transition-all"
            >
              Get Started for Free <ArrowRight size={18} />
            </button>
            <button 
              onClick={() => navigate("/login")}
              className="px-8 py-4 bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all"
            >
              <Play size={16} fill="currentColor" /> Watch Demo
            </button>
          </div>
        </div>

        {/* 3D Illustration / SVG Graphics */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 bg-indigo-500/10 dark:bg-cyan-500/5 rounded-full filter blur-3xl animate-pulse"></div>
          
          {/* Custom Decorative Floating Financial Elements */}
          <div className="w-80 h-80 md:w-[450px] md:h-[450px] relative animate-float-1">
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full filter drop-shadow-2xl">
              <defs>
                <linearGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
                <linearGradient id="barGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              {/* Outer Glow Ring */}
              <circle cx="100" cy="100" r="80" fill="none" stroke="url(#circleGrad)" strokeWidth="6" strokeDasharray="300" strokeLinecap="round" className="animate-spin" style={{ animationDuration: '30s' }} />
              {/* Internal Glass Card Effect */}
              <rect x="35" y="45" width="130" height="110" rx="16" fill="rgba(255, 255, 255, 0.08)" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="1.5" className="backdrop-blur-sm" />
              {/* Mock Bar Charts */}
              <rect x="50" y="110" width="16" height="30" rx="4" fill="url(#barGrad)" />
              <rect x="75" y="90" width="16" height="50" rx="4" fill="url(#circleGrad)" />
              <rect x="100" y="80" width="16" height="60" rx="4" fill="url(#barGrad)" />
              <rect x="125" y="65" width="16" height="75" rx="4" fill="url(#circleGrad)" />
              
              {/* Floating Shield Check Icon */}
              <circle cx="150" cy="50" r="16" fill="#10b981" />
              <path d="M145 50 l3 3 l7 -7" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            
            {/* Floating Pill Badges */}
            <div className="absolute top-10 left-0 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 animate-float-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <div className="text-left">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Salary Credited</p>
                <p className="text-xs font-extrabold">+₹75,000</p>
              </div>
            </div>

            <div className="absolute bottom-10 right-4 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 animate-float-3">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <div className="text-left">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Shopping Expense</p>
                <p className="text-xs font-extrabold">-₹16,500</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="bg-slate-100/50 dark:bg-slate-900/20 py-16 relative z-10 border-y border-slate-200/50 dark:border-slate-800/40">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-2">
            <h4 className="text-3xl md:text-5xl font-extrabold text-indigo-600 dark:text-cyan-400">{usersCount.toLocaleString()}+</h4>
            <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Total Active Users</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-3xl md:text-5xl font-extrabold text-indigo-600 dark:text-cyan-400">₹{savedCount}L+</h4>
            <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">User Wealth Saved</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-3xl md:text-5xl font-extrabold text-indigo-600 dark:text-cyan-400">{reportsCount.toLocaleString()}+</h4>
            <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Reports Compiled</p>
          </div>
          <div className="space-y-2">
            <h4 className="text-3xl md:text-5xl font-extrabold text-indigo-600 dark:text-cyan-400">99.9%</h4>
            <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">Cloud Sync Uptime</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div className="text-center max-w-xl mx-auto space-y-4 mb-16">
          <h3 className="text-3xl font-extrabold">All-in-One Wealth Intelligence</h3>
          <p className="text-slate-400 text-sm">Everything you need to automate budgets, gain deep intelligence on card transactions, and save faster.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <div 
                key={index} 
                className="glass-card p-6 border border-slate-200/50 hover:scale-[1.03] hover:border-indigo-500/20 dark:hover:border-cyan-500/20 transition-all duration-300 flex flex-col group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center mb-6 shadow-md`}>
                  <Icon size={20} />
                </div>
                <h4 className="text-lg font-bold mb-2 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">{feat.title}</h4>
                <p className="text-slate-400 text-xs leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-100/50 dark:bg-slate-900/20 py-20 border-y border-slate-200/50 dark:border-slate-800/40 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto space-y-4 mb-16">
            <h3 className="text-3xl font-extrabold">Trusted by Smart Savers</h3>
            <p className="text-slate-400 text-sm">See how FinFlow is helping thousands take control of their budgets and spend intelligently.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((test, idx) => (
              <div key={idx} className="glass-card p-8 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-4 text-amber-500">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm italic leading-relaxed">"{test.quote}"</p>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-200/50 dark:border-slate-800/30">
                  <img src={test.photo} alt={test.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <h5 className="text-xs font-bold">{test.name}</h5>
                    <span className="text-[10px] text-slate-400">{test.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-4xl mx-auto px-6 py-24 relative z-10">
        <div className="text-center space-y-4 mb-16">
          <h3 className="text-3xl font-extrabold">Frequently Asked Questions</h3>
          <p className="text-slate-400 text-sm">Have queries about FinFlow? Here are immediate answers.</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div 
                key={index}
                className="glass-card border border-slate-200/50 dark:border-slate-800/40 overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                >
                  <span className="font-bold text-sm md:text-base">{faq.q}</span>
                  <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-185' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-slate-500 dark:text-slate-400 text-xs md:text-sm leading-relaxed border-t border-slate-100 dark:border-slate-800/60 animate-float-slow">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-6 pb-24 relative z-10">
        <div className="glass-card p-12 bg-gradient-to-r from-indigo-900/40 via-slate-900/60 to-indigo-900/40 border border-indigo-500/20 text-center rounded-3xl relative overflow-hidden shimmer-wrapper">
          <div className="absolute inset-0 bg-indigo-500/5 backdrop-blur-sm pointer-events-none"></div>
          <div className="relative z-10 max-w-xl mx-auto space-y-6">
            <h3 className="text-3xl font-extrabold text-white">Unlock Your Financial Freedom Today</h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Create an account in 60 seconds. Start monitoring cash flows, earning reward points, and receiving custom advice. No card required.
            </p>
            <button
              onClick={() => navigate("/signup")}
              className="px-8 py-4 bg-white dark:bg-cyan-500 text-indigo-950 dark:text-slate-950 font-bold rounded-2xl hover:scale-105 transition-all shadow-xl shadow-black/10 inline-flex items-center gap-2"
            >
              Create Free Account <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-100/80 dark:bg-slate-950/40 border-t border-slate-200/50 dark:border-slate-850 px-6 py-12 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 dark:from-cyan-400 dark:to-indigo-600 flex items-center justify-center">
                <span className="font-extrabold text-white text-xl">FF</span>
              </div>
              <h1 className="font-bold text-xl">FinFlow</h1>
            </div>
            <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
              A premium personal finance monitoring framework optimizing savings streaks, category budgeting, and AI wealth intelligence. Built for modern builders.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-xs uppercase tracking-wider mb-4">Product</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-indigo-500">Expense Tracker</a></li>
              <li><a href="#" className="hover:text-indigo-500">Budget Planner</a></li>
              <li><a href="#" className="hover:text-indigo-500">AI Advisor</a></li>
              <li><a href="#" className="hover:text-indigo-500">Gamification</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-xs uppercase tracking-wider mb-4">Company</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-indigo-500">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-500">Terms of Service</a></li>
              <li><a href="#" className="hover:text-indigo-500">Security Standard</a></li>
              <li><a href="#" className="hover:text-indigo-500">Developer Portal</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-slate-200/50 dark:border-slate-800/40 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400">
          <p>© 2026 FinFlow Technologies Inc. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-indigo-500">Twitter</a>
            <a href="#" className="hover:text-indigo-500">LinkedIn</a>
            <a href="#" className="hover:text-indigo-500">GitHub</a>
          </div>
        </div>
      </footer>

    </div>
  );
};
export default LandingPage;

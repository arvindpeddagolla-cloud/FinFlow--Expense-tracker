import React from "react";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { 
  Trophy, 
  Coins, 
  Flame, 
  Lock, 
  CheckCircle,
  HelpCircle,
  TrendingUp,
  UserCheck
} from "lucide-react";

export const Gamification: React.FC = () => {
  const { profile } = useAuth();
  const { totals } = useFinance();

  const achievements = [
    {
      id: "🏆 First Budget Created",
      title: "First Budget Created",
      desc: "Unlocked by setting up your first monthly savings goal.",
      icon: "🏆",
      points: 150
    },
    {
      id: "💰 Saved ₹10,000",
      title: "Wealth Builder",
      desc: "Unlocked by maintaining a net savings of at least ₹10,000 this month.",
      icon: "💰",
      points: 150
    },
    {
      id: "📈 3 Months Savings Streak",
      title: "Consistency Master",
      desc: "Unlocked by saving money consecutively for 3 months.",
      icon: "📈",
      points: 150
    },
    {
      id: "🎯 Budget Master",
      title: "Budget Master",
      desc: "Unlocked by creating 4 or more category limits.",
      icon: "🎯",
      points: 150
    }
  ];

  // Mock savers leaderboard
  const leaderboard = [
    { rank: 1, name: "Aarav Sharma", points: 850, savingRate: "42%", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop" },
    { rank: 2, name: "Neha Iyer", points: 720, savingRate: "38%", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop" },
    { rank: 3, name: profile?.name || "John Doe", points: profile?.points || 350, savingRate: totals.income > 0 ? `${Math.round((totals.savings / totals.income) * 100)}%` : "25%", avatar: profile?.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop", isUser: true },
    { rank: 4, name: "Vikram Sen", points: 410, savingRate: "28%", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop" },
    { rank: 5, name: "Priya Rao", points: 380, savingRate: "22%", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop" }
  ].sort((a, b) => b.points - a.points).map((item, idx) => ({ ...item, rank: idx + 1 }));

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Achievements Center</h2>
        <p className="text-slate-400 text-xs font-semibold">Track your savings streak, unlock performance badges, and review the savers leaderboard.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Streak card */}
        <div className="glass-card p-6 border border-slate-200/50 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Savings Streak</span>
            <h4 className="text-3xl font-extrabold text-indigo-600 dark:text-cyan-400 flex items-center gap-2">
              <Flame size={28} className="text-orange-500 fill-orange-500 animate-pulse" /> 
              {profile?.streak || 3} Months
            </h4>
            <p className="text-[10px] text-slate-400 font-semibold">May 2026, June 2026, July 2026 consecutive savings.</p>
          </div>
        </div>

        {/* Reward points card */}
        <div className="glass-card p-6 border border-slate-200/50 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Reward Points Balance</span>
            <h4 className="text-3xl font-extrabold text-amber-500 flex items-center gap-2">
              <Coins size={28} className="text-amber-500 animate-pulse" /> 
              {profile?.points || 350} pts
            </h4>
            <p className="text-[10px] text-slate-400 font-semibold">+150 pts awarded per badge unlock.</p>
          </div>
        </div>

        {/* Level card */}
        <div className="glass-card p-6 border border-slate-200/50 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Financial Tier Status</span>
            <h4 className="text-3xl font-extrabold text-emerald-500 flex items-center gap-2">
              <Trophy size={28} /> Silver Saver
            </h4>
            <p className="text-[10px] text-slate-400 font-semibold">Reach 500 points to unlock Gold status tier.</p>
          </div>
        </div>

      </div>

      {/* Main Grid: Badges vs Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Badges List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 border border-slate-200/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Badges Roadmap</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {achievements.map((ach) => {
                const isUnlocked = profile?.badges?.includes(ach.id);
                return (
                  <div 
                    key={ach.id}
                    className={`p-5 rounded-2xl border flex gap-4 transition-all duration-300 ${
                      isUnlocked 
                        ? 'glass-card border-indigo-500/30 dark:border-cyan-500/30 bg-indigo-500/[0.01]' 
                        : 'bg-slate-100/50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                      isUnlocked ? 'bg-gradient-to-tr from-amber-400 to-orange-500 text-white shadow-md' : 'bg-slate-950 text-slate-600'
                    }`}>
                      {isUnlocked ? ach.icon : <Lock size={16} />}
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">{ach.title}</span>
                        {isUnlocked && <CheckCircle size={12} className="text-emerald-500" />}
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">{ach.desc}</p>
                      <span className="text-[9px] uppercase font-bold text-amber-500 block">+{ach.points} Points</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Savers Leaderboard */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 border border-slate-200/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Savers Leaderboard</h3>
            
            <div className="space-y-4">
              {leaderboard.map((user) => (
                <div 
                  key={user.rank}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    user.isUser 
                      ? 'bg-indigo-600/10 border-indigo-500/30 dark:bg-cyan-500/10 dark:border-cyan-400/30' 
                      : 'border-slate-100 dark:border-slate-800/40 bg-slate-100/30 dark:bg-slate-950/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Rank Badge */}
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      user.rank === 1 ? 'bg-amber-500 text-slate-950' : 
                      user.rank === 2 ? 'bg-slate-300 text-slate-950' : 
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {user.rank}
                    </span>
                    
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                    
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate flex items-center gap-1">
                        {user.name}
                        {user.isUser && <span className="text-[8px] uppercase tracking-wider text-indigo-500 font-bold bg-indigo-500/10 px-1 rounded">You</span>}
                      </p>
                      <span className="text-[9px] text-slate-400">Saving Rate: {user.savingRate}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-amber-500">{user.points} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
export default Gamification;

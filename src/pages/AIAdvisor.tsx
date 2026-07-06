import React, { useState, useEffect, useRef } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { 
  Sparkles, 
  Send, 
  BrainCircuit, 
  TrendingDown, 
  AlertCircle, 
  HelpCircle,
  Clock,
  Coins
} from "lucide-react";

interface Message {
  sender: "ai" | "user";
  text: string;
  timestamp: Date;
}

export const AIAdvisor: React.FC = () => {
  const { incomes, expenses, budgets, totals } = useFinance();
  const { profile } = useAuth();
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputQuery, setInputQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Key metrics calculated dynamically
  const currentMonthStr = "2026-07";
  const lastMonthStr = "2026-06";

  const currentExpenses = expenses.filter(e => e.date.startsWith(currentMonthStr));
  const lastExpenses = expenses.filter(e => e.date.startsWith(lastMonthStr));

  // Compute category spikes (e.g. Shopping)
  const getCategorySpendDiff = (cat: string) => {
    const cur = currentExpenses.filter(e => e.category.includes(cat)).reduce((s, e) => s + e.amount, 0);
    const last = lastExpenses.filter(e => e.category.includes(cat)).reduce((s, e) => s + e.amount, 0);
    
    if (last === 0) return { percent: 0, text: "" };
    const diff = cur - last;
    const percent = Math.round((diff / last) * 100);
    return {
      percent,
      text: diff > 0 
        ? `You spent ${percent}% more on ${cat} this month compared to last month.` 
        : `Great! You reduced your ${cat} spending by ${Math.abs(percent)}% compared to last month.`
    };
  };

  const shoppingStats = getCategorySpendDiff("Shopping");
  
  // Subscription calculation
  const subscriptionCost = currentExpenses
    .filter(e => e.category.includes("Subscription"))
    .reduce((s, e) => s + e.amount, 0);

  // Predictive remaining days run-rate
  const getRemainingDaysPrediction = () => {
    if (currentExpenses.length === 0 || totals.budget === 0) return "Not enough spending data to estimate.";
    
    const dayOfMonth = new Date().getDate(); // e.g. July 6th
    const avgSpendPerDay = totals.expense / dayOfMonth;
    const remainingBudget = totals.budget - totals.expense;
    
    if (remainingBudget <= 0) return "You have fully utilized your budget. Consider freezing non-essential card spending.";
    
    const daysLeft = Math.round(remainingBudget / avgSpendPerDay);
    const daysInMonthLeft = 31 - dayOfMonth;

    if (daysLeft < daysInMonthLeft) {
      return `At your current velocity of spending (₹${Math.round(avgSpendPerDay)}/day), your budget will run out in ${daysLeft} days, which is ${daysInMonthLeft - daysLeft} days before month-end. Consider cutting discretionary spending.`;
    } else {
      return `Great! At your current spending speed (₹${Math.round(avgSpendPerDay)}/day), your remaining budget is projected to comfortably last until month-end.`;
    }
  };

  const predictionsText = getRemainingDaysPrediction();

  // Initialize Chat
  useEffect(() => {
    const name = profile?.name?.split(" ")[0] || "there";
    setMessages([
      {
        sender: "ai",
        text: `Hello ${name}! I am FinFlow AI, your dedicated wealth advisor. I have analyzed your transactions for July 2026. Here's a brief summary:\n\n` +
          `• Total Outgoings: ₹${totals.expense.toLocaleString('en-IN')}\n` +
          (subscriptionCost > 0 ? `• Subscription Overhead: ₹${subscriptionCost} (You could save ₹${Math.round(subscriptionCost * 0.4)} by trimming unused plans)\n` : '') +
          (shoppingStats.percent > 0 ? `• ${shoppingStats.text}\n` : '') +
          `• Run-rate warning: ${predictionsText.substring(0, 100)}...\n\n` +
          `How can I help you optimize your wealth today? Try asking about "savings", "subscriptions", or "budget run rate".`,
        timestamp: new Date()
      }
    ]);
  }, [profile, totals, subscriptionCost, shoppingStats.percent]);

  // Scroll to bottom on chat update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    const userMsg: Message = {
      sender: "user",
      text: inputQuery,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    const query = inputQuery.toLowerCase();
    setInputQuery("");
    setIsTyping(true);

    // Simulate AI thinking delay
    await new Promise(r => setTimeout(r, 1200));

    let reply = "I understand your query. Let me analyze your ledger records to give you standard advice. Consider regulating category budgets and maintaining a savings streak of at least 3 months to secure FinFlow bonus points.";
    
    if (query.includes("save") || query.includes("saving")) {
      reply = `To accelerate your savings: \n1. Your current savings rate is ${totals.income > 0 ? Math.round((totals.savings / totals.income) * 100) : 0}%. A secure goal is 30%.\n2. Consider moving surplus cash into investment vaults. You earned ₹${(incomes.filter(i => i.source === "Investments").reduce((s, i) => s + i.amount, 0))} from investments this month. Increasing investments by ₹5,000 can compound your wealth over time.`;
    } else if (query.includes("subscription") || query.includes("netflix") || query.includes("premium")) {
      reply = `You currently pay ₹${subscriptionCost.toLocaleString('en-IN')} towards subscription categories. Trimming recurring bills like overlapping streaming services is an easy win. E.g., suspending a ₹649/mo plan will save ₹7,788 annually.`;
    } else if (query.includes("shopping") || query.includes("spend")) {
      reply = shoppingStats.percent > 0
        ? `Yes, ${shoppingStats.text} Shopping accounts for a substantial share of non-essential outflow. Try setting a strict Shopping category budget limit of ₹10,000 to curb impulse purchases.`
        : `Your shopping expenses are healthy. You spent ₹${currentExpenses.filter(e => e.category.includes("Shopping")).reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')} on shopping this month.`;
    } else if (query.includes("run rate") || query.includes("days") || query.includes("budget")) {
      reply = predictionsText;
    } else if (query.includes("score") || query.includes("health")) {
      reply = `Your Financial Health Score is currently at a rating. To improve: \n• Keep category utilization ratios below 80%.\n• Avoid cash-burn rate exceeding income.\n• Log at least 4 expenses weekly to trigger consistency points.`;
    }

    const aiMsg: Message = {
      sender: "ai",
      text: reply,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">FinFlow AI Advisor</h2>
        <p className="text-slate-400 text-xs font-semibold">Conversational artificial intelligence auditing transaction logs and predicting anomalies.</p>
      </div>

      {/* Advisory Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Predict card */}
        <div className="glass-card p-5 border border-indigo-500/10 dark:border-cyan-500/20 bg-indigo-500/[0.02] flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
            <Clock size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Remaining days run-rate</span>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-450 mt-1.5 leading-relaxed">{predictionsText}</p>
          </div>
        </div>

        {/* Cost trims card */}
        <div className="glass-card p-5 border border-indigo-500/10 dark:border-cyan-500/20 bg-indigo-500/[0.02] flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <TrendingDown size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Cost Trim Recommendations</span>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-450 mt-1.5 leading-relaxed">
              {subscriptionCost > 0 
                ? `suspend duplicate streaming plans. Saving potential: ₹${Math.round(subscriptionCost * 0.4)}/month.`
                : "No active subscriptions logged. Add recurring bills to trace savings."}
            </p>
          </div>
        </div>

        {/* Spike card */}
        <div className="glass-card p-5 border border-indigo-500/10 dark:border-cyan-500/20 bg-indigo-500/[0.02] flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
            <AlertCircle size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Anomaly / Category Spikes</span>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-450 mt-1.5 leading-relaxed">
              {shoppingStats.percent > 0 
                ? shoppingStats.text
                : "No abnormal spikes detected this month compared to June ledger records."}
            </p>
          </div>
        </div>

      </div>

      {/* Interactive Chat Console */}
      <div className="glass-card border border-slate-200/60 h-[500px] flex flex-col overflow-hidden">
        
        {/* Chat Header */}
        <div className="p-4 bg-slate-100/50 dark:bg-slate-950/20 border-b border-slate-200/50 dark:border-slate-800/40 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-600 flex items-center justify-center">
            <BrainCircuit size={18} className="text-white" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">FinFlow AI Copilot</h4>
            <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active Audit Engine
            </span>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex gap-3 max-w-[80%] ${
                msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs border ${
                msg.sender === "user" 
                  ? "bg-indigo-600 text-white border-indigo-700" 
                  : "bg-slate-900 text-cyan-400 border-slate-800"
              }`}>
                {msg.sender === "user" ? "U" : "AI"}
              </div>
              <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                msg.sender === "user"
                  ? "bg-indigo-600/10 text-slate-800 dark:text-slate-200 rounded-tr-none border border-indigo-500/10"
                  : "bg-slate-100/60 dark:bg-slate-950/40 text-slate-700 dark:text-slate-350 rounded-tl-none border border-slate-200/20"
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-center">
              <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-850 text-cyan-400 flex items-center justify-center text-xs">AI</div>
              <div className="p-3 bg-slate-950/40 rounded-2xl rounded-tl-none border border-slate-800/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={chatEndRef}></div>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200/50 dark:border-slate-800/40 flex gap-3">
          <input
            type="text"
            placeholder="Type standard questions on savings rate or subscription audits..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="glass-input text-xs"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={isTyping || !inputQuery.trim()}
            className="px-5 bg-indigo-600 dark:bg-cyan-500 text-white dark:text-slate-950 rounded-xl font-bold hover:brightness-105 active:scale-95 disabled:opacity-50 transition-all"
          >
            <Send size={14} />
          </button>
        </form>

      </div>

    </div>
  );
};
export default AIAdvisor;

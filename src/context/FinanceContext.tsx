import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import dbService, { Income, Expense, Budget, Notification } from "../services/db";
import confetti from "canvas-confetti";

interface FinanceContextType {
  incomes: Income[];
  expenses: Expense[];
  budgets: Budget[];
  notifications: Notification[];
  loading: boolean;
  
  // CRUD Actions
  addIncome: (income: Omit<Income, "userId">) => Promise<void>;
  updateIncome: (income: Income) => Promise<void>;
  deleteIncome: (incomeId: string) => Promise<void>;
  
  addExpense: (expense: Omit<Expense, "userId">) => Promise<void>;
  updateExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (expenseId: string) => Promise<void>;
  
  saveBudget: (budget: Omit<Budget, "userId">) => Promise<void>;
  deleteBudget: (budgetId: string) => Promise<void>;
  
  addNotification: (title: string, message: string, type: Notification['type']) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  
  // Custom Analytics
  healthScore: number;
  healthLabel: "Excellent" | "Good" | "Average" | "Needs Improvement";
  healthColor: string;
  totals: {
    income: number;
    expense: number;
    budget: number;
    savings: number;
    budgetUsagePercent: number;
  };
  
  // Gamification & Badges
  unlockedBadge: string | null;
  setUnlockedBadge: (badge: string | null) => void;
  awardPoints: (amount: number) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used within a FinanceProvider");
  return context;
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, refreshProfile } = useAuth();
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [unlockedBadge, setUnlockedBadge] = useState<string | null>(null);

  const uid = user?.uid || user?.id;

  // Load finance data
  useEffect(() => {
    if (!uid) {
      setIncomes([]);
      setExpenses([]);
      setBudgets([]);
      setNotifications([]);
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        const [incList, expList, budList, notList] = await Promise.all([
          dbService.getIncomes(uid),
          dbService.getExpenses(uid),
          dbService.getBudgets(uid),
          dbService.getNotifications(uid)
        ]);
        setIncomes(incList);
        setExpenses(expList);
        setBudgets(budList);
        setNotifications(notList);
      } catch (e) {
        console.error("Failed to load financial records", e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [uid]);

  // Aggregate Calculations
  const getAggregates = () => {
    const currentMonthStr = "2026-07"; // Hardcoded to match our active workspace timeline
    
    const monthlyIncomes = incomes.filter(i => i.date.startsWith(currentMonthStr));
    const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonthStr));
    
    const totalIncome = monthlyIncomes.reduce((sum, item) => sum + item.amount, 0);
    const totalExpense = monthlyExpenses.reduce((sum, item) => sum + item.amount, 0);
    
    // Find budget for current month or get default from profile
    const activeBudgetObj = budgets.find(b => b.month === currentMonthStr) || budgets[0];
    const totalBudget = activeBudgetObj ? activeBudgetObj.monthlyBudget : 50000;
    
    const savings = totalIncome - totalExpense;
    const budgetUsagePercent = totalBudget > 0 ? (totalExpense / totalBudget) * 100 : 0;
    
    return {
      income: totalIncome,
      expense: totalExpense,
      budget: totalBudget,
      savings,
      budgetUsagePercent
    };
  };

  const totals = getAggregates();

  // Financial Health Score calculation
  const calculateHealthScore = () => {
    if (totals.income === 0 && totals.expense === 0) return { score: 70, label: "Good" as const, color: "text-emerald-500" };
    
    // 1. Savings Rate (40 pts)
    const savingsRate = totals.income > 0 ? totals.savings / totals.income : 0;
    let savingsScore = 0;
    if (savingsRate >= 0.3) savingsScore = 40;
    else if (savingsRate > 0) savingsScore = savingsRate * (40 / 0.3);
    
    // 2. Budget Usage (30 pts)
    let budgetScore = 0;
    if (totals.budgetUsagePercent === 0) budgetScore = 20;
    else if (totals.budgetUsagePercent <= 80) budgetScore = 30;
    else if (totals.budgetUsagePercent <= 100) budgetScore = 30 - (totals.budgetUsagePercent - 80) * 1; // decay
    else budgetScore = Math.max(0, 10 - (totals.budgetUsagePercent - 100) * 0.5); // penalty for overspending
    
    // 3. Expense-to-Income Ratio (15 pts)
    const expIncRatio = totals.income > 0 ? totals.expense / totals.income : 1;
    let ratioScore = 0;
    if (expIncRatio <= 0.5) ratioScore = 15;
    else if (expIncRatio <= 0.8) ratioScore = 15 - (expIncRatio - 0.5) * 30; // decay
    else ratioScore = Math.max(0, 6 - (expIncRatio - 0.8) * 20);

    // 4. Spending Diversity & Safety (15 pts)
    // Extra points for logging things, diverse categories, active management
    const uniqueCategories = new Set(expenses.map(e => e.category)).size;
    const diversityScore = Math.min(15, uniqueCategories * 2.5);

    const rawScore = Math.round(savingsScore + budgetScore + ratioScore + diversityScore);
    const score = Math.max(0, Math.min(100, rawScore));

    let label: "Excellent" | "Good" | "Average" | "Needs Improvement" = "Average";
    let color = "text-amber-500";

    if (score >= 80) {
      label = "Excellent";
      color = "text-emerald-500";
    } else if (score >= 60) {
      label = "Good";
      color = "text-cyan-500";
    } else if (score >= 40) {
      label = "Average";
      color = "text-amber-500";
    } else {
      label = "Needs Improvement";
      color = "text-rose-500";
    }

    return { score, label, color };
  };

  const { score: healthScore, label: healthLabel, color: healthColor } = calculateHealthScore();

  // Gamification helper
  const awardPoints = async (amount: number) => {
    if (!uid || !profile) return;
    const currentPoints = profile.points || 0;
    const updatedPoints = currentPoints + amount;
    
    const updated = await dbService.updateProfile(uid, {
      points: updatedPoints
    });
    await refreshProfile();
  };

  const checkAndUnlockBadge = async (badgeName: string) => {
    if (!uid || !profile) return;
    const currentBadges = profile.badges || [];
    if (!currentBadges.includes(badgeName)) {
      const updatedBadges = [...currentBadges, badgeName];
      // trigger confetti!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      setUnlockedBadge(badgeName);
      
      // Update profile and database
      await dbService.updateProfile(uid, {
        badges: updatedBadges,
        points: (profile.points || 0) + 150 // award 150 points for badge
      });
      await refreshProfile();
      
      // Add system notification for unlocking
      await addNotification(
        "🏆 Badge Unlocked!",
        `Congratulations! You unlocked the "${badgeName}" badge and earned 150 bonus points.`,
        'success'
      );
    }
  };

  // CRUD Implementations
  const addIncome = async (income: Omit<Income, "userId">) => {
    if (!uid) return;
    const record = await dbService.addIncome({ ...income, userId: uid });
    setIncomes(prev => [record, ...prev]);
    await awardPoints(50); // 50 points for recording income
    
    // Check savings badge: Saved ₹10,000
    const currentMonthStr = "2026-07";
    const monthlyIncomes = [record, ...incomes].filter(i => i.date.startsWith(currentMonthStr));
    const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonthStr));
    const currentSavings = monthlyIncomes.reduce((s, i) => s + i.amount, 0) - monthlyExpenses.reduce((s, e) => s + e.amount, 0);
    
    if (currentSavings >= 10000) {
      await checkAndUnlockBadge("💰 Saved ₹10,000");
    }
  };

  const updateIncome = async (income: Income) => {
    const record = await dbService.updateIncome(income);
    setIncomes(prev => prev.map(item => item.id === income.id ? record : item));
  };

  const deleteIncome = async (incomeId: string) => {
    if (!uid) return;
    await dbService.deleteIncome(uid, incomeId);
    setIncomes(prev => prev.filter(item => item.id !== incomeId));
  };

  const addExpense = async (expense: Omit<Expense, "userId">) => {
    if (!uid) return;
    const record = await dbService.addExpense({ ...expense, userId: uid });
    setExpenses(prev => [record, ...prev]);
    await awardPoints(10); // 10 points for tracking expense

    // Trigger Budget utilization warnings
    const currentMonthStr = "2026-07";
    const monthlyExpenses = [record, ...expenses].filter(e => e.date.startsWith(currentMonthStr));
    const categoryExp = monthlyExpenses.filter(e => e.category === expense.category).reduce((s, e) => s + e.amount, 0);
    
    // Get budget limit
    const activeBudget = budgets.find(b => b.month === currentMonthStr) || budgets[0];
    if (activeBudget) {
      const totalBudget = activeBudget.monthlyBudget;
      const totalExpensesAmount = monthlyExpenses.reduce((s, e) => s + e.amount, 0);
      
      // Category budget warning
      if (activeBudget.categoryBudgets && activeBudget.categoryBudgets[expense.category]) {
        const catLimit = activeBudget.categoryBudgets[expense.category];
        const ratio = categoryExp / catLimit;
        if (ratio >= 1.0) {
          await addNotification(
            "⚠️ Budget Exceeded!",
            `You have exceeded your monthly budget for ${expense.category}. Limit: ₹${catLimit}, Spent: ₹${categoryExp}`,
            'warning'
          );
        } else if (ratio >= 0.8) {
          await addNotification(
            "⚠️ Budget Warning",
            `You have used ${Math.round(ratio * 100)}% of your monthly budget for ${expense.category}.`,
            'warning'
          );
        }
      }

      // Total budget warning
      if (totalExpensesAmount > totalBudget) {
        await addNotification(
          "🚨 Total Budget Exceeded!",
          `You have spent ₹${totalExpensesAmount}, which exceeds your total monthly budget of ₹${totalBudget}.`,
          'warning'
        );
      } else if (totalExpensesAmount / totalBudget >= 0.85) {
        await addNotification(
          "⚠️ Approaching Budget Limit",
          `Your total spending has reached ${Math.round((totalExpensesAmount / totalBudget) * 100)}% of your budget limit.`,
          'warning'
        );
      }
    }
  };

  const updateExpense = async (expense: Expense) => {
    const record = await dbService.updateExpense(expense);
    setExpenses(prev => prev.map(item => item.id === expense.id ? record : item));
  };

  const deleteExpense = async (expenseId: string) => {
    if (!uid) return;
    await dbService.deleteExpense(uid, expenseId);
    setExpenses(prev => prev.filter(item => item.id !== expenseId));
  };

  const saveBudget = async (budget: Omit<Budget, "userId">) => {
    if (!uid) return;
    const record = await dbService.saveBudget({ ...budget, userId: uid });
    setBudgets(prev => {
      const idx = prev.findIndex(b => b.month === budget.month);
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = record;
        return updated;
      }
      return [record, ...prev];
    });
    
    await awardPoints(100); // 100 points for budget setting
    await checkAndUnlockBadge("🏆 First Budget Created");

    // Check if category budgets are set
    if (budget.categoryBudgets && Object.keys(budget.categoryBudgets).length >= 4) {
      await checkAndUnlockBadge("🎯 Budget Master");
    }
  };

  const deleteBudget = async (budgetId: string) => {
    if (!uid) return;
    await dbService.deleteBudget(uid, budgetId);
    setBudgets(prev => prev.filter(item => item.id !== budgetId));
  };

  const addNotification = async (title: string, message: string, type: Notification['type']) => {
    if (!uid) return;
    const newNotif: Notification = {
      userId: uid,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      type
    };
    const record = await dbService.addNotification(newNotif);
    setNotifications(prev => [record, ...prev]);
  };

  const markNotificationRead = async (notificationId: string) => {
    if (!uid) return;
    await dbService.markNotificationRead(uid, notificationId);
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
  };

  const clearAllNotifications = async () => {
    if (!uid) return;
    await dbService.clearAllNotifications(uid);
    setNotifications([]);
  };

  return (
    <FinanceContext.Provider value={{
      incomes,
      expenses,
      budgets,
      notifications,
      loading,
      addIncome,
      updateIncome,
      deleteIncome,
      addExpense,
      updateExpense,
      deleteExpense,
      saveBudget,
      deleteBudget,
      addNotification,
      markNotificationRead,
      clearAllNotifications,
      healthScore,
      healthLabel,
      healthColor,
      totals,
      unlockedBadge,
      setUnlockedBadge,
      awardPoints
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

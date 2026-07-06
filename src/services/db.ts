import { 
  isFirebaseConfigured, 
  db 
} from "./firebase";
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  getDoc 
} from "firebase/firestore";

// Types
export interface Income {
  id?: string;
  userId: string;
  source: string;
  amount: number;
  notes: string;
  date: string; // YYYY-MM-DD
}

export interface Expense {
  id?: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  description: string;
  paymentMethod: string;
  receiptUrl?: string;
  date: string; // YYYY-MM-DD
}

export interface Budget {
  id?: string;
  userId: string;
  monthlyBudget: number;
  month: string; // YYYY-MM
  categoryBudgets?: { [category: string]: number };
}

export interface Notification {
  id?: string;
  userId: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type?: 'warning' | 'info' | 'success' | 'ai';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photo?: string;
  role?: string;
  createdAt: string;
  points?: number;
  streak?: number;
  badges?: string[];
  lastSavingMonth?: string;
}

// Mock Database Initial Seeding
const seedDemoData = (userId: string) => {
  const incomes: Income[] = [];
  const expenses: Expense[] = [];
  const budgets: Budget[] = [];
  const notifications: Notification[] = [
    { id: "not-1", userId, title: "Welcome to FinFlow AI", message: "Congratulations! You have set up your premium dashboard. Get ready to analyze your cash flow.", createdAt: new Date().toISOString(), read: false, type: 'success' }
  ];

  localStorage.setItem(`finflow_incomes_${userId}`, JSON.stringify(incomes));
  localStorage.setItem(`finflow_expenses_${userId}`, JSON.stringify(expenses));
  localStorage.setItem(`finflow_budgets_${userId}`, JSON.stringify(budgets));
  localStorage.setItem(`finflow_notifications_${userId}`, JSON.stringify(notifications));
  
  // Set profile gamification
  const profile: UserProfile = {
    id: userId,
    name: "John Doe",
    email: "demo@finflow.com",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
    createdAt: new Date().toISOString(),
    points: 0,
    streak: 1,
    badges: [],
    role: "user",
    lastSavingMonth: "2026-06"
  };
  
  // Check if admin email
  if (userId === "admin-demo-id") {
    profile.name = "FinFlow Administrator";
    profile.email = "admin@finflow.com";
    profile.role = "admin";
    profile.photo = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop";
  }

  localStorage.setItem(`finflow_profile_${userId}`, JSON.stringify(profile));
  localStorage.setItem(`finflow_seeded_${userId}`, "true");
  return profile;
};

// Helper: simulated latency
const delay = (ms = 400) => new Promise(r => setTimeout(r, ms));

// Database Service Adapter
export const dbService = {
  // Profiles
  async getProfile(userId: string): Promise<UserProfile | null> {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as UserProfile) : null;
    } else {
      await delay(100);
      const isSeeded = localStorage.getItem(`finflow_seeded_${userId}`);
      if (!isSeeded) {
        return seedDemoData(userId);
      }
      const data = localStorage.getItem(`finflow_profile_${userId}`);
      return data ? JSON.parse(data) : null;
    }
  },

  async updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile> {
    if (isFirebaseConfigured) {
      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);
      const current = docSnap.exists() ? docSnap.data() : {};
      const updated = { ...current, ...data, id: userId };
      await setDoc(docRef, updated, { merge: true });
      return updated as UserProfile;
    } else {
      await delay(300);
      const current = await this.getProfile(userId) || { id: userId, name: "John Doe", email: "", createdAt: new Date().toISOString() };
      const updated = { ...current, ...data };
      localStorage.setItem(`finflow_profile_${userId}`, JSON.stringify(updated));
      return updated as UserProfile;
    }
  },

  // Incomes
  async getIncomes(userId: string): Promise<Income[]> {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "income"), where("userId", "==", userId), orderBy("date", "desc"));
      const querySnapshot = await getDocs(q);
      const incomes: Income[] = [];
      querySnapshot.forEach(doc => {
        incomes.push({ id: doc.id, ...doc.data() } as Income);
      });
      return incomes;
    } else {
      await delay(200);
      await this.getProfile(userId); // ensure seeded
      const data = localStorage.getItem(`finflow_incomes_${userId}`);
      const incomes = data ? JSON.parse(data) : [];
      return incomes.sort((a: Income, b: Income) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  },

  async addIncome(income: Income): Promise<Income> {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "income"), income);
      return { id: docRef.id, ...income };
    } else {
      await delay(300);
      const list = await this.getIncomes(income.userId);
      const newIncome = { id: `inc-${Date.now()}`, ...income };
      list.push(newIncome);
      localStorage.setItem(`finflow_incomes_${income.userId}`, JSON.stringify(list));
      return newIncome;
    }
  },

  async updateIncome(income: Income): Promise<Income> {
    if (isFirebaseConfigured && income.id) {
      await setDoc(doc(db, "income", income.id), income);
      return income;
    } else {
      await delay(300);
      const list = await this.getIncomes(income.userId);
      const index = list.findIndex(i => i.id === income.id);
      if (index !== -1) {
        list[index] = income;
        localStorage.setItem(`finflow_incomes_${income.userId}`, JSON.stringify(list));
      }
      return income;
    }
  },

  async deleteIncome(userId: string, incomeId: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      await deleteDoc(doc(db, "income", incomeId));
      return true;
    } else {
      await delay(200);
      const list = await this.getIncomes(userId);
      const filtered = list.filter(i => i.id !== incomeId);
      localStorage.setItem(`finflow_incomes_${userId}`, JSON.stringify(filtered));
      return true;
    }
  },

  // Expenses
  async getExpenses(userId: string): Promise<Expense[]> {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "expenses"), where("userId", "==", userId), orderBy("date", "desc"));
      const querySnapshot = await getDocs(q);
      const expenses: Expense[] = [];
      querySnapshot.forEach(doc => {
        expenses.push({ id: doc.id, ...doc.data() } as Expense);
      });
      return expenses;
    } else {
      await delay(200);
      await this.getProfile(userId); // ensure seeded
      const data = localStorage.getItem(`finflow_expenses_${userId}`);
      const expenses = data ? JSON.parse(data) : [];
      return expenses.sort((a: Expense, b: Expense) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  },

  async addExpense(expense: Expense): Promise<Expense> {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "expenses"), expense);
      return { id: docRef.id, ...expense };
    } else {
      await delay(300);
      const list = await this.getExpenses(expense.userId);
      const newExpense = { id: `exp-${Date.now()}`, ...expense };
      list.push(newExpense);
      localStorage.setItem(`finflow_expenses_${expense.userId}`, JSON.stringify(list));
      return newExpense;
    }
  },

  async updateExpense(expense: Expense): Promise<Expense> {
    if (isFirebaseConfigured && expense.id) {
      await setDoc(doc(db, "expenses", expense.id), expense);
      return expense;
    } else {
      await delay(300);
      const list = await this.getExpenses(expense.userId);
      const index = list.findIndex(e => e.id === expense.id);
      if (index !== -1) {
        list[index] = expense;
        localStorage.setItem(`finflow_expenses_${expense.userId}`, JSON.stringify(list));
      }
      return expense;
    }
  },

  async deleteExpense(userId: string, expenseId: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      await deleteDoc(doc(db, "expenses", expenseId));
      return true;
    } else {
      await delay(200);
      const list = await this.getExpenses(userId);
      const filtered = list.filter(e => e.id !== expenseId);
      localStorage.setItem(`finflow_expenses_${userId}`, JSON.stringify(filtered));
      return true;
    }
  },

  // Budgets
  async getBudgets(userId: string): Promise<Budget[]> {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "budgets"), where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      const budgets: Budget[] = [];
      querySnapshot.forEach(doc => {
        budgets.push({ id: doc.id, ...doc.data() } as Budget);
      });
      return budgets;
    } else {
      await delay(200);
      await this.getProfile(userId); // ensure seeded
      const data = localStorage.getItem(`finflow_budgets_${userId}`);
      return data ? JSON.parse(data) : [];
    }
  },

  async saveBudget(budget: Budget): Promise<Budget> {
    if (isFirebaseConfigured) {
      if (budget.id) {
        await setDoc(doc(db, "budgets", budget.id), budget);
        return budget;
      } else {
        const docRef = await addDoc(collection(db, "budgets"), budget);
        return { id: docRef.id, ...budget };
      }
    } else {
      await delay(300);
      const list = await this.getBudgets(budget.userId);
      const existingIdx = list.findIndex(b => b.month === budget.month);
      let savedBudget: Budget;
      
      if (existingIdx !== -1) {
        savedBudget = { ...list[existingIdx], ...budget };
        list[existingIdx] = savedBudget;
      } else {
        savedBudget = { id: `bud-${Date.now()}`, ...budget };
        list.push(savedBudget);
      }
      
      localStorage.setItem(`finflow_budgets_${budget.userId}`, JSON.stringify(list));
      return savedBudget;
    }
  },

  async deleteBudget(userId: string, budgetId: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      await deleteDoc(doc(db, "budgets", budgetId));
      return true;
    } else {
      await delay(200);
      const list = await this.getBudgets(userId);
      const filtered = list.filter(b => b.id !== budgetId);
      localStorage.setItem(`finflow_budgets_${userId}`, JSON.stringify(filtered));
      return true;
    }
  },

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    if (isFirebaseConfigured) {
      const q = query(collection(db, "notifications"), where("userId", "==", userId), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const notifications: Notification[] = [];
      querySnapshot.forEach(doc => {
        notifications.push({ id: doc.id, ...doc.data() } as Notification);
      });
      return notifications;
    } else {
      await delay(100);
      await this.getProfile(userId); // ensure seeded
      const data = localStorage.getItem(`finflow_notifications_${userId}`);
      const notifications = data ? JSON.parse(data) : [];
      return notifications.sort((a: Notification, b: Notification) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },

  async addNotification(notification: Notification): Promise<Notification> {
    if (isFirebaseConfigured) {
      const docRef = await addDoc(collection(db, "notifications"), notification);
      return { id: docRef.id, ...notification };
    } else {
      const list = await this.getNotifications(notification.userId);
      const newNotif = { id: `not-${Date.now()}`, ...notification };
      list.unshift(newNotif);
      localStorage.setItem(`finflow_notifications_${notification.userId}`, JSON.stringify(list));
      return newNotif;
    }
  },

  async markNotificationRead(userId: string, notificationId: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      await setDoc(doc(db, "notifications", notificationId), { read: true }, { merge: true });
      return true;
    } else {
      const list = await this.getNotifications(userId);
      const index = list.findIndex(n => n.id === notificationId);
      if (index !== -1) {
        list[index].read = true;
        localStorage.setItem(`finflow_notifications_${userId}`, JSON.stringify(list));
      }
      return true;
    }
  },

  async clearAllNotifications(userId: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      // Typically we'd batch delete, in mock we empty
      const q = query(collection(db, "notifications"), where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach(async doc => {
        await deleteDoc(doc.ref);
      });
      return true;
    } else {
      localStorage.setItem(`finflow_notifications_${userId}`, JSON.stringify([]));
      return true;
    }
  },

  // Admin Dashboard - Stats
  async getAdminStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    totalTransactions: number;
    totalRevenue: number; // Sum of all income
    usersList: UserProfile[];
  }> {
    await delay(300);
    // In firebase mode, we can fetch collections lengths
    // In local demo mode, we pull all localstorage values for active accounts
    const usersList: UserProfile[] = [];
    let totalTransactions = 0;
    let totalRevenue = 0;

    // In demo mode we look at keys in localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("finflow_profile_")) {
        try {
          const profile = JSON.parse(localStorage.getItem(key) || "{}");
          usersList.push(profile);
          
          const uid = profile.id;
          const incomesData = localStorage.getItem(`finflow_incomes_${uid}`);
          const expensesData = localStorage.getItem(`finflow_expenses_${uid}`);
          
          const incomes = incomesData ? JSON.parse(incomesData) : [];
          const expenses = expensesData ? JSON.parse(expensesData) : [];
          
          totalTransactions += incomes.length + expenses.length;
          totalRevenue += incomes.reduce((acc: number, inc: any) => acc + (inc.amount || 0), 0);
        } catch (e) {
          console.error("Error reading storage for admin stats", e);
        }
      }
    }

    // Default seed if empty
    if (usersList.length === 0) {
      usersList.push({
        id: "demo-user-id",
        name: "John Doe",
        email: "demo@finflow.com",
        photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
        createdAt: new Date().toISOString(),
        points: 350,
        streak: 3,
        badges: ["🏆 First Budget Created", "📈 3 Months Savings Streak"],
        role: "user"
      });
      totalTransactions = 11;
      totalRevenue = 93000;
    }

    return {
      totalUsers: usersList.length + 12, // add padding for design look
      activeUsers: usersList.length + 5,
      totalTransactions,
      totalRevenue,
      usersList
    };
  }
};
export default dbService;

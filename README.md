# FinFlow – Ultimate Personal Finance Management Platform

FinFlow is a premium, feature-rich, and visually stunning fintech web application built using **React 19**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Chart.js**. It features a **dual-mode adapter** supporting real-time database synchronization with **Google Firebase** and a fully functional local-storage fallback.

---

## 💎 Design Philosophy & Core Aesthetics
* **Glassmorphic Layouts:** Modern translucent panels, backdrop blurs (`backdrop-blur-md`), and thin glowing border shadows tailored for both Dark and Light themes.
* **Ambient Lighting:** Custom CSS animations (`animate-float-slow`) and neon gradient accents inspired by premium web startups.
* **Micro-Animations:** Fluid tab selections, hover effects on transactional elements, and particle confetti streams when completing goals.

---

## 🚀 Key Feature Matrix
* **Dashboard Summary:** Real-time balances for Total Income, Outgoings, Remaining Budget, Savings, and an animated Financial Health Score dial.
* **Portfolio Ledger:** Complete CRUD logs for earnings and expense records, with category tagging, payment methods, search indexing, and receipt upload simulations.
* **Target Budgeting:** Monthly thresholds and category limits, with progressive utility bars and warning alert boxes for limits approaching 80% or 100%.
* **Interactive Analytics:** Six distinct Chart.js representations:
  * Category Spending (Pie)
  * Budget Utilization Ring (Doughnut)
  * Monthly Outgoings Comparison (Bar)
  * Income vs Expenses Growth (Line)
  * Savings Velocity Trend (Line)
  * Categorized Value Comparison (Bar)
* **FinFlow AI Advisor:** Heuristic-based conversational chatbot that analyzes actual records to predict remaining run-rate durations, identify category spikes, and detect subscription trims.
* **Gamification Center:** Consecutive months saving streaks, rewards points, and badges roadmap popups (e.g. *Saved ₹10,000*, *First Budget Created*).
* **Statement Exports:** Instant PDF report formatting (via jsPDF) and Excel workbook exports containing full details.
* **Admin Dashboard:** Telemetry tracking, user directory permissions edits, and local cache resetting.

---

## 🛠 Technology Stack
* **Frontend Core:** React 19, TypeScript, Vite
* **Navigation:** React Router DOM (Guarded routing structures)
* **Styling & Motion:** Tailwind CSS v3, Lucide Icons, Framer Motion
* **Visuals & Charts:** Chart.js, React ChartJS 2
* **Backend Adapter:** Firebase Authentication, Firestore DB, Firebase Storage
* **Document compilation:** jsPDF, jsPDF-AutoTable, SheetJS (XLSX)
* **Effects:** Canvas Confetti

---

## 💻 Local Quickstart

### 1. Prerequisite Installations
Ensure you have Node.js (v18+) and npm installed on your machine.

### 2. Startup Commands
Clone this workspace and run:
```bash
# Install dependencies
npm install

# Start local Vite server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Firebase live configurations (Optional)
To connect live Firebase cloud databases, create a `.env` file in the root directory:
```ini
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```
*Note: If these values are omitted, FinFlow runs securely in Local Demo mode.*

### 🔑 Sandbox Credentials (Demo Mode)
* **Demo User:** `demo@finflow.com` | `password123`
* **Administrator:** `admin@finflow.com` | `password123`

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

// Register all standard ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Custom Global Defaults for Premium Fintech Look
export const getChartOptions = (darkMode: boolean) => {
  const textColor = darkMode ? "#94A3B8" : "#64748B";
  const gridColor = darkMode ? "rgba(148, 163, 184, 0.05)" : "rgba(100, 116, 139, 0.05)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: textColor,
          font: {
            family: "Plus Jakarta Sans",
            weight: 600 as const,
            size: 11
          },
          boxWidth: 12,
          padding: 15
        }
      },
      tooltip: {
        backgroundColor: darkMode ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.95)",
        titleColor: darkMode ? "#F8FAFC" : "#0F172A",
        bodyColor: darkMode ? "#CBD5E1" : "#475569",
        borderColor: darkMode ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: {
          family: "Plus Jakarta Sans",
          weight: "bold" as const,
          size: 12
        },
        bodyFont: {
          family: "Plus Jakarta Sans",
          size: 12
        },
        displayColors: true,
        boxPadding: 4,
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== undefined) {
              label += '₹' + context.parsed.y.toLocaleString('en-IN');
            } else if (context.parsed !== undefined) {
              label += '₹' + context.parsed.toLocaleString('en-IN');
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: gridColor,
          drawBorder: false
        },
        ticks: {
          color: textColor,
          font: {
            family: "Plus Jakarta Sans",
            size: 10
          }
        }
      },
      y: {
        grid: {
          color: gridColor,
          drawBorder: false
        },
        ticks: {
          color: textColor,
          font: {
            family: "Plus Jakarta Sans",
            size: 10
          },
          callback: function(value: any) {
            if (value >= 1000) {
              return "₹" + (value / 1000) + "k";
            }
            return "₹" + value;
          }
        }
      }
    }
  };
};

export const chartColors = {
  indigo: {
    solid: "#4f46e5",
    gradient: ["rgba(79, 70, 229, 0.3)", "rgba(79, 70, 229, 0.0)"]
  },
  cyan: {
    solid: "#06b6d4",
    gradient: ["rgba(6, 182, 212, 0.3)", "rgba(6, 182, 212, 0.0)"]
  },
  rose: {
    solid: "#f43f5e",
    gradient: ["rgba(244, 63, 94, 0.3)", "rgba(244, 63, 94, 0.0)"]
  },
  emerald: {
    solid: "#10b981",
    gradient: ["rgba(16, 185, 129, 0.3)", "rgba(16, 185, 129, 0.0)"]
  },
  amber: {
    solid: "#f59e0b",
    gradient: ["rgba(245, 158, 11, 0.3)", "rgba(245, 158, 11, 0.0)"]
  },
  violet: {
    solid: "#8b5cf6",
    gradient: ["rgba(139, 92, 246, 0.3)", "rgba(139, 92, 246, 0.0)"]
  }
};

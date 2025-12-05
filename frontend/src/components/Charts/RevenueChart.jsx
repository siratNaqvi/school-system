import { useState } from "react";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";

export default function RevenueChart({ data = {}, loading }) {
  const [viewMode, setViewMode] = useState('monthly'); // 'monthly' or 'yearly'
  
  if (loading) return <div className="h-64 bg-slate-100 rounded-xl animate-pulse"></div>;

  // Handle both old format (array) and new format (object with monthly/yearly)
  let chartLabels = [];
  let chartData = [];
  
  if (Array.isArray(data)) {
    // Legacy format - array of 12 months
    chartLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    chartData = data;
  } else if (data.monthly && data.yearly) {
    // New format with both monthly and yearly
    if (viewMode === 'monthly') {
      chartLabels = data.monthly.labels;
      chartData = data.monthly.data;
    } else {
      chartLabels = data.yearly.labels;
      chartData = data.yearly.data;
    }
  }
  
  const chartConfig = {
    labels: chartLabels,
    datasets: [
      {
        label: viewMode === 'monthly' ? "Monthly Revenue (PKR)" : "Yearly Revenue (PKR)",
        data: chartData,
        backgroundColor: "#6366f1", // Indigo
        borderRadius: 4,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { borderDash: [4, 4] } },
      x: { grid: { display: false } }
    }
  };

  return (
    <div className="h-full w-full flex flex-col">
      {/* Toggle Buttons */}
      {data.monthly && data.yearly && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setViewMode('monthly')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              viewMode === 'monthly'
                ? 'bg-indigo-500 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setViewMode('yearly')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              viewMode === 'yearly'
                ? 'bg-indigo-500 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Yearly
          </button>
        </div>
      )}
      
      {/* Chart */}
      <div className="flex-1">
        <Bar data={chartConfig} options={options} />
      </div>
    </div>
  );
}
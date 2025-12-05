import { Line } from "react-chartjs-2"; 
import "chart.js/auto"; 

export default function AttendanceChart({ data = [], loading }) {
  if (loading) return <div className="h-64 bg-slate-100 rounded-xl animate-pulse"></div>;

  const labels = data.map(d => d.label); 
  const values = data.map(d => d.value);

  const chartData = {
    labels, 
    datasets: [
      {
        label: "Attendance %",
        data: values,
        fill: true,
        tension: 0.4,
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        borderColor: "#10b981",
        pointBackgroundColor: "#fff",
        pointBorderColor: "#10b981",
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { 
        beginAtZero: true, 
        max: 100,
        grid: { borderDash: [4, 4] },
        ticks: { callback: function(value) { return value + '%'; } }
      },
      x: { grid: { display: false } }
    }
  };

  return (
    <div className="h-full w-full">
      <Line data={chartData} options={options} />
    </div>
  );
}
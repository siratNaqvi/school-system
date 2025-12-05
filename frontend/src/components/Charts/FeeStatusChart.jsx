import { Doughnut } from "react-chartjs-2";
import "chart.js/auto";

export default function FeeStatusChart({ paid = 0, unpaid = 0, loading, size = 180 }) {
  if (loading) return <div className="h-48 bg-slate-100 rounded-xl animate-pulse"></div>;

  const total = Number(paid || 0) + Number(unpaid || 0);

  const chartData = {
    labels: ["Paid", "Unpaid"],
    datasets: [
      {
        data: [paid, unpaid],
        backgroundColor: ["#10b981", "#f43f5e"], // Emerald & Rose
        borderWidth: 0,
        hoverOffset: 4
      }
    ]
  };

  const options = {
    cutout: "75%",
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
            label: function(context) {
                let label = context.label || '';
                if (label) {
                    label += ': ';
                }
                if (context.parsed !== null) {
                    label += new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR' }).format(context.parsed);
                }
                return label;
            }
        }
      }
    }
  };

  const formatCurrency = (val) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <Doughnut data={chartData} options={options} />
        <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Total</span>
          <span className="text-lg font-extrabold text-slate-800">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#10b981' }}></span>
          <span className="text-sm text-slate-600">Paid</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#f43f5e' }}></span>
          <span className="text-sm text-slate-600">Unpaid</span>
        </div>
      </div>
    </div>
  );
}
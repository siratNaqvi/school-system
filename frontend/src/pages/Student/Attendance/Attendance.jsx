import { useState, useEffect, useMemo } from "react";
import axiosClient from "../../../api/axiosClient";
import { Calendar, Check, X, Clock, AlertCircle, BarChart3 } from "lucide-react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";

export default function Attendance() {
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, late: 0, leave: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const res = await axiosClient.get("/student/attendance");
      const data = res.data.attendance || [];
      const statistics = res.data.stats || { present: 0, absent: 0, late: 0, leave: 0 };
      if (!Array.isArray(data)) throw new Error("Invalid data");
      const sortedData = [...data].sort((a, b) => new Date(b.date) - new Date(a.date));
      setAttendance(sortedData);
      setStats(statistics);
    } catch (err) {
      setError("Failed to load attendance records.");
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  // --- CHART DATA ---
  const chartData = useMemo(() => {
    if (!attendance.length) return [];
    const today = new Date();
    const currentMonth = today.getMonth(); 
    const currentYear = today.getFullYear();
    const currentMonthData = attendance.filter(record => {
      const [year, month] = record.date.split('-').map(Number);
      return (month - 1) === currentMonth && year === currentYear;
    });
    currentMonthData.sort((a, b) => new Date(a.date) - new Date(b.date));
    return currentMonthData.map(record => {
      let value = 0;
      if (record.status === 'present') value = 100;
      else if (record.status === 'late') value = 50;
      else if (record.status === 'absent') value = 0;
      else value = null; 
      const dateObj = new Date(record.date);
      const label = dateObj.toLocaleDateString('default', { day: 'numeric', month: 'short' });
      return { label, value };
    });
  }, [attendance]);

  const getStatusBadge = (status) => {
    const styles = {
        present: "bg-emerald-100 text-emerald-700",
        absent: "bg-rose-100 text-rose-700",
        late: "bg-amber-100 text-amber-700",
        leave: "bg-blue-100 text-blue-700",
        default: "bg-slate-100 text-slate-600"
    };
    const icons = {
        present: <Check size={12} />, absent: <X size={12} />, late: <Clock size={12} />, leave: <Calendar size={12} />
    };
    const style = styles[status] || styles.default;
    const icon = icons[status] || null;
    return (
        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider w-fit ${style}`}>
            {icon} {status}
        </span>
    );
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg mb-6"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 rounded-2xl"></div>)}
        </div>
        <div className="h-64 bg-slate-100 rounded-2xl mt-8"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm"><Calendar size={18} /></div>
            Attendance
        </h1>
        <p className="text-slate-500 mt-1 text-sm ml-1">Daily records and monthly analysis.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3">
             <div className="p-1.5 bg-red-100 rounded-full"><AlertCircle size={16} /></div>
             <span className="font-medium text-sm">{error}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Present" value={stats.present} color="text-emerald-600" bg="bg-emerald-50" border="border-emerald-100" />
        <StatCard label="Absent" value={stats.absent} color="text-rose-600" bg="bg-rose-50" border="border-rose-100" />
        <StatCard label="Late" value={stats.late} color="text-amber-600" bg="bg-amber-50" border="border-amber-100" />
        <StatCard label="On Leave" value={stats.leave} color="text-blue-600" bg="bg-blue-50" border="border-blue-100" />
      </div>

      {/* Daily Log Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 className="font-bold text-slate-800 flex items-center gap-2 text-base">
             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div> Daily Log
          </h2>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">History</span>
        </div>
        <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white border-b border-slate-100 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-4 font-semibold text-slate-400 text-[10px] uppercase tracking-wider bg-slate-50/80 backdrop-blur">Date</th>
                <th className="p-4 font-semibold text-slate-400 text-[10px] uppercase tracking-wider bg-slate-50/80 backdrop-blur">Status</th>
                <th className="p-4 font-semibold text-slate-400 text-[10px] uppercase tracking-wider bg-slate-50/80 backdrop-blur">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attendance.length > 0 ? (
                attendance.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4 text-slate-700 font-medium text-sm">
                      {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-4">{getStatusBadge(record.status)}</td>
                    <td className="p-4 text-sm text-slate-400 italic group-hover:text-slate-500">
                      {record.remarks || "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="p-12 text-center text-slate-400 italic">
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monthly Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
           <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><BarChart3 size={18} /></div>
                <h2 className="font-bold text-slate-800 text-base">{new Date().toLocaleString('default', { month: 'long' })} Overview</h2>
           </div>
          <div className="flex gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Present</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span>Late</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span>Absent</span>
          </div>
        </div>
        
        <div className="h-[250px] w-full"> 
          <AttendanceChart data={chartData} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, bg, border }) {
  return (
    <div className={`${bg} ${border} border p-4 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center transition-transform hover:scale-105`}>
      <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
      <div className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">{label}</div>
    </div>
  );
}

function AttendanceChart({ data = [] }) {
  const labels = data.map(d => d.label);
  const values = data.map(d => d.value);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Status Score",
        data: values,
        fill: true,
        tension: 0.3, 
        backgroundColor: "rgba(99, 102, 241, 0.05)", 
        borderColor: "#6366f1",
        borderWidth: 2,
        pointBackgroundColor: (ctx) => {
          const v = ctx.raw;
          if (v === 100) return '#10b981';
          if (v === 50) return '#f59e0b';
          if (v === 0) return '#f43f5e';
          return '#e2e8f0';
        },
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        titleFont: { size: 10, weight: 'bold', family: 'sans-serif' },
        bodyFont: { size: 12, family: 'sans-serif' },
        callbacks: {
          label: (context) => {
            const v = context.raw;
            if (v === 100) return 'Status: Present';
            if (v === 50) return 'Status: Late';
            if (v === 0) return 'Status: Absent';
            return 'N/A';
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 110,
        grid: { borderDash: [4, 4], color: '#f1f5f9' },
        ticks: { 
          callback: (value) => {
            if (value === 100) return 'P';
            if (value === 50) return 'L';
            if (value === 0) return 'A';
            return '';
          },
          font: { size: 10, weight: 'bold' },
          color: '#94a3b8',
          padding: 10
        },
        border: { display: false }
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 10, weight: '500' },
          color: '#94a3b8',
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 12
        },
        border: { display: false }
      }
    }
  };

  return <Line data={chartData} options={options} />;
}
import { useEffect, useState, useCallback, useRef } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Users, GraduationCap, BookOpen, TrendingUp,
  Calendar, MoreHorizontal
} from "lucide-react";
import AttendanceChart from "../../../components/Charts/AttendanceChart";

export default function StaffDashboardHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [moreOpen, setMoreOpen] = useState(false);
  const menuRef = useRef(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/staff/dashboard");
      setData(res.data);
    } catch (error) {
      console.error("Dashboard load failed", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  useEffect(() => {
    function onDoc(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMoreOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const stats = data?.stats || { total_students: 0, total_sections: 0 };
  const attendanceTrend = data?.attendance_trend || [];
  const lateTrend = data?.late_trend || [];
  const leaveTrend = data?.leave_trend || [];

  const handleRefresh = async () => { await fetchDashboard(); setMoreOpen(false); };

  if (loading) return (
    <div className="max-w-7xl mx-auto space-y-6 p-6 animate-pulse">
      <div className="h-12 w-48 bg-slate-200 rounded-lg mb-8"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Teacher Overview</h1>
          <p className="text-slate-500 mt-1">Welcome back, here's your class summary.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm text-sm font-medium text-slate-600">
            <Calendar size={16} className="text-indigo-500"/>
            {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard title="Total Students" value={stats.total_students} icon={GraduationCap} trend="Active" color="blue" />
        <KpiCard title="Total Sections" value={stats.total_sections} icon={BookOpen} trend="Assigned" color="purple" />
        <KpiCard title="Avg Attendance" 
                 value={`${attendanceTrend.length ? Math.round(attendanceTrend.reduce((acc, curr) => acc + curr.percentage, 0) / attendanceTrend.length) : 0}%`} 
                 icon={TrendingUp} trend="7 Days" color="emerald" />
        <KpiCard title="Total Records" value={attendanceTrend.length} icon={Users} trend="Recent" color="orange" />
      </div>

      {/* CHART + WEEKLY TRENDS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Attendance Analytics */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex justify-between items-center mb-6 relative">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Attendance Analytics</h3>
              <p className="text-xs text-slate-400 mt-1">Last 7 days attendance percentage</p>
            </div>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMoreOpen((s) => !s)}
                className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"
                aria-expanded={moreOpen}
                aria-haspopup="true"
                title="More"
              >
                <MoreHorizontal size={20} />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 z-30">
                  <ul className="py-2">
                    <li>
                      <button onClick={handleRefresh} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50">Refresh Data</button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
          <div className="h-72 w-full">
            <AttendanceChart 
              data={attendanceTrend.map(item => ({ label: item.label, value: item.percentage }))} 
              loading={loading} 
            />
          </div>
        </div>

        {/* Weekly Trends Modern Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 text-lg">Weekly Trends</h3>
            <div className="px-2 py-1 bg-slate-50 rounded text-xs font-bold text-slate-500">Last 7 Days</div>
          </div>

          <div className="space-y-6">
            {/* Late Arrivals */}
            <TrendBarCard title="Late Arrivals" data={lateTrend} color="orange" />
            {/* Leave Count */}
            <TrendBarCard title="On Leave" data={leaveTrend} color="purple" />
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, trend, color }) {
  const colors = {
    blue: { bg: "bg-blue-50", text: "text-blue-600", iconBg: "bg-blue-100" },
    purple: { bg: "bg-purple-50", text: "text-purple-600", iconBg: "bg-purple-100" },
    orange: { bg: "bg-orange-50", text: "text-orange-600", iconBg: "bg-orange-100" },
    emerald: { bg: "bg-emerald-50", text: "text-emerald-600", iconBg: "bg-emerald-100" },
  };
  const theme = colors[color] || colors.blue;

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group cursor-default relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${theme.bg} opacity-50 group-hover:scale-150 transition-transform duration-500`}></div>
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-2xl ${theme.iconBg} ${theme.text}`}>
            <Icon size={24} />
          </div>
          {trend && (
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              {trend}
            </span>
          )}
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight truncate" title={value}>
            {value}
          </h3>
        </div>
      </div>
    </div>
  );
}

// Modern Weekly Trend Card Bar Component
function TrendBarCard({ title, data, color }) {
  const colors = {
    orange: "from-orange-400 to-orange-500",
    purple: "from-purple-400 to-purple-500"
  };

  const total = data.reduce((sum, d) => sum + d.count, 0) || 1;
  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="bg-gradient-to-br from-white to-white rounded-2xl p-4 border border-slate-100 shadow-sm">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold text-slate-700">{title}</span>
        <span className="text-xl font-bold text-slate-900">{data.reduce((s,d)=>s+d.count,0)}</span>
      </div>
      <div className="flex items-end gap-2 h-20">
        {data.map((d, i) => {
          const height = d.count > 0 ? Math.max((d.count / maxCount) * 100, 10) : 5;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full relative h-full flex flex-col justify-end">
                <div 
                  className={`w-full bg-gradient-to-t ${colors[color]} rounded-t-md transition-all duration-500 hover:from-${color}-500 hover:to-${color}-600 cursor-pointer flex items-end justify-center pb-1`}
                  style={{ height: `${height}%` }}
                  title={`${d.count} ${title.toLowerCase()}`}
                >
                  {d.count > 0 && (
                    <span className="text-[10px] font-bold text-white">{d.count}</span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}

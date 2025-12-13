import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Users, GraduationCap, BookOpen, TrendingUp,
  Calendar, MoreHorizontal, ArrowUpRight, CheckCircle,
  XCircle, Clock, AlertCircle, Phone, Mail
} from "lucide-react";
import AttendanceChart from "../../../components/Charts/AttendanceChart";

export default function StaffDashboardHome() {
  const navigate = useNavigate();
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

  useEffect(() => { 
    fetchDashboard(); 
  }, [fetchDashboard]);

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
  const recentAttendance = data?.recent_attendance || [];

  const handleRefresh = async () => { 
    await fetchDashboard(); 
    setMoreOpen(false); 
  };

  // Calculate average attendance
  const avgAttendance = attendanceTrend.length 
    ? Math.round(attendanceTrend.reduce((acc, curr) => acc + (curr.percentage || 0), 0) / attendanceTrend.length) 
    : 0;

  // Calculate today's stats from recent attendance
  const today = new Date().toISOString().split('T')[0];
  const todayRecords = recentAttendance.filter(r => r.date === today);
  const presentToday = todayRecords.filter(r => r.status?.toLowerCase() === 'present').length;
  const absentToday = todayRecords.filter(r => r.status?.toLowerCase() === 'absent').length;

  if (loading) return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="h-12 w-48 bg-slate-200 rounded-lg mb-8"></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 h-96 bg-slate-200 rounded-3xl"></div>
        <div className="h-96 bg-slate-200 rounded-3xl"></div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overview</h1>
          <p className="text-slate-500 mt-1">Welcome back, here's what's happening today.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm text-sm font-medium text-slate-600">
            <Calendar size={16} className="text-indigo-500"/>
            {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* --- KPI CARDS --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <KpiCard 
          title="Total Students" 
          value={stats.total_students} 
          icon={GraduationCap} 
          trend="+12%"
          color="blue"
        />
        <KpiCard 
          title="Total Sections" 
          value={stats.total_sections} 
          icon={BookOpen} 
          trend="Stable"
          color="purple"
        />
        <KpiCard 
          title="Avg Attendance" 
          value={`${avgAttendance}%`} 
          icon={TrendingUp} 
          trend="+8.4%"
          color="emerald"
        />
        <KpiCard 
          title="Present Today" 
          value={presentToday} 
          icon={CheckCircle} 
          trend={presentToday > 0 ? "Active" : "None"}
          color="orange"
        />
      </div>

      {/* --- MAIN CHARTS SECTION --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-8">
          
        {/* Attendance Analytics */}
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-0 mb-6 relative">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Attendance Analytics</h3>
              <p className="text-xs text-slate-400 mt-1">Last 7 days attendance overview</p>
            </div>

            {/* More menu - three dots */}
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
                      <button 
                        onClick={handleRefresh} 
                        className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50"
                      >
                        Refresh Data
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <AttendanceChart 
              data={attendanceTrend.map(item => ({ 
                label: item.label, 
                value: item.percentage || item.value || 0 
              }))} 
              loading={loading} 
            />
          </div>
        </div>

        {/* Weekly Trends */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col">
          <div className="w-full flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 text-lg">Weekly Trends</h3>
            <div className="px-2 py-1 bg-slate-50 rounded text-xs font-bold text-slate-500">Last 7 Days</div>
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-6">
            {/* Late Arrivals */}
            <TrendBarCard 
              title="Late Arrivals" 
              data={lateTrend.length ? lateTrend : Array(7).fill({ label: '', count: 0 })} 
              color="orange" 
            />
            
            {/* Leave Count */}
            <TrendBarCard 
              title="On Leave" 
              data={leaveTrend.length ? leaveTrend : Array(7).fill({ label: '', count: 0 })} 
              color="purple" 
            />
          </div>
        </div>
      </div>

      {/* --- RECENT ACTIVITY & TODAY'S SUMMARY SECTION --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          
        {/* Recent Attendance List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
            <h3 className="font-bold text-slate-800 text-lg">Recent Activity</h3>
            <button 
              onClick={() => navigate("/staff/students/attendance")}
              className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1"
            >
              Mark Attendance <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentAttendance.length > 0 ? (
              recentAttendance.slice(0, 8).map((act, i) => {
                const statusColors = {
                  present: { bg: 'bg-green-50 text-green-600', icon: CheckCircle },
                  absent: { bg: 'bg-red-50 text-red-600', icon: XCircle },
                  late: { bg: 'bg-yellow-50 text-yellow-600', icon: Clock },
                  leave: { bg: 'bg-blue-50 text-blue-600', icon: AlertCircle }
                };
                const status = act.status?.toLowerCase() || 'present';
                const StatusIcon = statusColors[status]?.icon || CheckCircle;
                const colorClass = statusColors[status]?.bg || 'bg-slate-100 text-slate-500';

                return (
                  <div key={i} className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4 hover:bg-slate-50 transition-colors group cursor-pointer">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                      <StatusIcon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{act.student || 'Unknown Student'}</p>
                      <p className="text-xs text-slate-500 mt-0.5 capitalize">{act.status || 'N/A'}</p>
                    </div>
                    <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                      {act.time || act.date || 'Today'}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm">
                No recent activities found.
              </div>
            )}
          </div>
        </div>

        {/* Today's Summary / Quick Stats */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300 lg:sticky lg:top-8">
          <h3 className="font-bold text-slate-800 text-lg mb-6">Today's Summary</h3>
          
          <div className="space-y-4">
            <SummaryCard
              icon={CheckCircle}
              title="Present"
              value={presentToday}
              subtitle="Students marked present"
              color="green"
            />

            <SummaryCard
              icon={XCircle}
              title="Absent"
              value={absentToday}
              subtitle="Students absent today"
              color="red"
            />

            <SummaryCard
              icon={Clock}
              title="Late"
              value={todayRecords.filter(r => r.status?.toLowerCase() === 'late').length}
              subtitle="Students came late"
              color="yellow"
            />
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <button
              onClick={() => navigate("/staff/students")}
              className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2"
            >
              <Users size={18} /> View All Students
            </button>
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
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group cursor-default relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${theme.bg} opacity-50 group-hover:scale-150 transition-transform duration-500`}></div>
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-3 sm:mb-4">
          <div className={`p-2 sm:p-3 rounded-2xl ${theme.iconBg} ${theme.text}`}>
            <Icon size={20} className="sm:w-6 sm:h-6" />
          </div>
          {trend && (
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              <ArrowUpRight size={12} /> {trend}
            </span>
          )}
        </div>
        
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight truncate" title={value}>
            {value}
          </h3>
        </div>
      </div>
    </div>
  );
}

function TrendBarCard({ title, data, color }) {
  const colors = {
    orange: { 
      gradient: "from-orange-400 via-orange-500 to-orange-600",
      light: "bg-orange-50",
      border: "border-orange-200",
      text: "text-orange-600",
      shadow: "shadow-orange-100",
      glow: "hover:shadow-orange-200"
    },
    purple: { 
      gradient: "from-purple-400 via-purple-500 to-purple-600",
      light: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-600",
      shadow: "shadow-purple-100",
      glow: "hover:shadow-purple-200"
    }
  };
  
  const theme = colors[color] || colors.orange;
  const total = data.reduce((sum, d) => sum + (d.count || 0), 0);
  const maxCount = Math.max(...data.map(d => d.count || 0), 1);

  return (
    <div className={`bg-gradient-to-br from-white to-slate-50 rounded-2xl p-4 sm:p-5 border ${theme.border} shadow-sm hover:shadow-md transition-all duration-300`}>
      <div className="flex justify-between items-center mb-3 sm:mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${theme.light} ${theme.border} border-2 flex-shrink-0`}></div>
          <span className="text-xs sm:text-sm font-bold text-slate-700">{title}</span>
        </div>
        <div className={`flex items-center gap-1 px-2 sm:px-3 py-1 ${theme.light} rounded-full`}>
          <span className={`text-base sm:text-lg font-extrabold ${theme.text}`}>{total}</span>
          <span className="text-[9px] sm:text-[10px] font-medium text-slate-500 uppercase">Total</span>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
          <div className="border-t border-slate-200"></div>
          <div className="border-t border-slate-200"></div>
          <div className="border-t border-slate-200"></div>
        </div>

        <div className="flex items-end gap-2 h-24 relative">
          {data.map((d, i) => {
            const count = d.count || 0;
            const height = count > 0 ? Math.max((count / maxCount) * 100, 8) : 4;
            const isHighest = count === maxCount && count > 0;
            
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="w-full relative h-full flex flex-col justify-end">
                  <div 
                    className={`w-full bg-gradient-to-t ${theme.gradient} rounded-t-lg transition-all duration-500 cursor-pointer flex items-center justify-center shadow-sm ${theme.shadow} group-hover:${theme.glow} group-hover:scale-105 relative overflow-hidden`}
                    style={{ height: `${height}%` }}
                    title={`${d.label}: ${count} ${title.toLowerCase()}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    {count > 0 && (
                      <span className="text-[11px] font-bold text-white drop-shadow-sm relative z-10">
                        {count}
                      </span>
                    )}
                    {isHighest && count > 0 && (
                      <div className="absolute -top-5 left-1/2 transform -translate-x-1/2">
                        <div className={`w-1.5 h-1.5 rounded-full ${theme.light} border ${theme.border} animate-pulse`}></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between mt-3 px-1 border-t border-slate-100 pt-2">
        {data.slice(0, 7).map((d, i) => (
          <span key={i} className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
            {d.label || `D${i+1}`}
          </span>
        ))}
      </div>

      {maxCount > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-medium">Daily Average</span>
          <span className={`text-xs font-bold ${theme.text}`}>
            {(total / data.length).toFixed(1)}
          </span>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon: Icon, title, value, subtitle, color }) {
  const colors = {
    green: { bg: "bg-green-50", border: "border-green-100", text: "text-green-600", valueText: "text-green-700" },
    red: { bg: "bg-red-50", border: "border-red-100", text: "text-red-600", valueText: "text-red-700" },
    yellow: { bg: "bg-yellow-50", border: "border-yellow-100", text: "text-yellow-600", valueText: "text-yellow-700" }
  };
  const theme = colors[color] || colors.green;

  return (
    <div className={`p-4 ${theme.bg} border ${theme.border} rounded-2xl`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-bold ${theme.text} uppercase`}>{title}</span>
        <Icon size={16} className={theme.text} />
      </div>
      <p className={`text-2xl font-bold ${theme.valueText}`}>{value}</p>
      <p className={`text-xs ${theme.text} mt-1`}>{subtitle}</p>
    </div>
  );
}
import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js"; // Standard import
import { 
  Users, GraduationCap, Wallet, BookOpen, Calendar, 
  ArrowUpRight, MoreHorizontal, Bell
} from "lucide-react";

// Import Custom Charts
import RevenueChart from "../../../components/Charts/RevenueChart";
import FeeStatusChart from "../../../components/Charts/FeeStatusChart";
import AttendanceChart from "../../../components/Charts/AttendanceChart";

export default function DashboardHome() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
    const [moreOpen, setMoreOpen] = useState(false);
    const menuRef = useRef(null);

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axiosClient.get("/admin/dashboard");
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

    // Close more menu when clicking outside
    useEffect(() => {
        function onDoc(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) setMoreOpen(false);
        }
        document.addEventListener('mousedown', onDoc);
        return () => document.removeEventListener('mousedown', onDoc);
    }, []);

    // Data Extraction
    const stats = data?.stats || { students: 0, staff: 0, classes: 0, revenue: 0 };
    const revenueData = data?.revenue_chart || { 
        monthly: { labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], data: Array(12).fill(0), period: new Date().getFullYear() },
        yearly: { labels: [], data: Array(5).fill(0) }
    };
    const attendanceData = data?.attendance_chart || Array(5).fill({ label: "", value: 0 });
    const feeData = data?.fee_status || { paid: 0, unpaid: 0 };
    const activities = data?.recent_activities || [];

    const handleRefresh = async () => {
        await fetchDashboard();
        setMoreOpen(false);
    };

    const handleExportCSV = (mode) => {
        let labels = [];
        let values = [];
        if (mode === 'monthly' && revenueData.monthly) {
            labels = revenueData.monthly.labels;
            values = revenueData.monthly.data;
        } else if (mode === 'yearly' && revenueData.yearly) {
            labels = revenueData.yearly.labels;
            values = revenueData.yearly.data;
        } else if (Array.isArray(revenueData)) {
            labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
            values = revenueData;
        }

        const rows = [['label','value'], ...labels.map((l,i) => [l, values[i] ?? 0])];
        const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `revenue_${mode}_${new Date().toISOString().slice(0,10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setMoreOpen(false);
    };

  const formatCurrency = (val) => new Intl.NumberFormat('en-PK', { 
    style: 'currency', currency: 'PKR', maximumFractionDigits: 0 
  }).format(val);

  if (loading) return (
    <div className="max-w-7xl mx-auto space-y-6 p-6 animate-pulse">
       <div className="h-12 w-48 bg-slate-200 rounded-lg mb-8"></div>
       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_,i) => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard 
            title="Total Students" 
            value={stats.students} 
            icon={GraduationCap} 
            trend="+12%"
            color="blue"
        />
        <KpiCard 
            title="Total Teachers" 
            value={stats.staff} 
            icon={Users} 
            trend="Stable"
            color="purple"
        />
        <KpiCard 
            title="Active Classes" 
            value={stats.classes} 
            icon={BookOpen} 
            trend="+2 New"
            color="orange"
        />
        <KpiCard 
            title="Total Revenue" 
            value={formatCurrency(stats.revenue)} 
            icon={Wallet} 
            trend="+8.4%"
            color="emerald"
            isCurrency
        />
      </div>

      {/* --- MAIN CHARTS SECTION --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Revenue Analysis */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
                         <div className="flex justify-between items-center mb-6 relative">
                                <div>
                                        <h3 className="font-bold text-slate-800 text-lg">Revenue Analytics</h3>
                                        <p className="text-xs text-slate-400 mt-1">Monthly fee collection overview</p>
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
                                                    <button onClick={handleRefresh} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50">Refresh Data</button>
                                                </li>
                                                <li>
                                                    <button onClick={() => handleExportCSV('monthly')} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50">Export Monthly CSV</button>
                                                </li>
                                                <li>
                                                    <button onClick={() => handleExportCSV('yearly')} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50">Export Yearly CSV</button>
                                                </li>
                                            </ul>
                                        </div>
                                    )}
                                </div>
                         </div>
             <div className="h-72 w-full">
                <RevenueChart data={revenueData} loading={loading} />
             </div>
          </div>

          {/* Fee Status */}
             <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col items-center">
                 <div className="w-full flex justify-between items-center mb-4">
                     <h3 className="font-bold text-slate-800 text-lg">Fee Status</h3>
                     <div className="px-2 py-1 bg-slate-50 rounded text-xs font-bold text-slate-500">This Month</div>
                 </div>

                 <div className="flex-1 flex items-center justify-center w-full">
                     <div className="w-full flex flex-col items-center">
                        <FeeStatusChart paid={feeData.paid} unpaid={feeData.unpaid} loading={loading} size={220} />
                     </div>
                 </div>
             </div>
      </div>

      {/* --- ATTENDANCE SECTION --- */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Activity List */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 text-lg">Recent Activity</h3>
                  <button 
                      onClick={() => navigate("/admin/activities")}
                      className="text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1"
                  >
                      View All <ArrowUpRight size={16} />
                  </button>
              </div>
              <div className="divide-y divide-slate-50">
                  {activities.map((act, i) => (
                      <div key={i} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors group cursor-pointer">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${act.color || 'bg-slate-100 text-slate-500'}`}>
                             <span className="font-bold text-sm">{act.title.charAt(0)}</span>
                          </div>
                          <div className="flex-1">
                              <p className="text-sm font-bold text-slate-800">{act.title}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{act.description}</p>
                          </div>
                          <span className="text-xs font-medium text-slate-400 whitespace-nowrap">{act.time}</span>
                      </div>
                  ))}
                  {activities.length === 0 && (
                      <div className="p-8 text-center text-slate-400 text-sm">No recent activities found.</div>
                  )}
              </div>
          </div>

          {/* Attendance Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow duration-300">
             <h3 className="font-bold text-slate-800 text-lg mb-6">Attendance Trend</h3>
             <div className="h-64">
                 <AttendanceChart data={attendanceData} loading={loading} />
             </div>
          </div>

      </div>

    </div>
  );
}

function KpiCard({ title, value, icon: Icon, trend, color, isCurrency }) {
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
                            <ArrowUpRight size={12} /> {trend}
                        </span>
                    )}
                </div>
                
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
                    <h3 
                        className={`font-extrabold text-slate-900 tracking-tight truncate ${isCurrency ? 'text-2xl' : 'text-3xl'}`}
                        title={value}
                    >
                        {value}
                    </h3>
                </div>
            </div>
        </div>
    );
}
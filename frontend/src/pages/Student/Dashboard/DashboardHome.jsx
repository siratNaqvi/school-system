/*export default function DashboardHome() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800">Student Dashboard</h1>
      <p className="text-gray-500 mt-2">View your profile, attendance, and fee details.</p>
    </div>
  );
}
*/import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient";
import { 
  User, GraduationCap, CreditCard, Calendar, ArrowRight, Loader2, TrendingUp, School
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DashboardHome() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosClient.get("/student/dashboard");
        setData(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data.");
      } finally {
        setTimeout(() => setLoading(false), 500);
      }
    };
    fetchDashboard();
  }, []);

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="flex justify-between items-end h-20">
            <div className="space-y-3">
                <div className="h-8 w-64 bg-slate-200 rounded-lg"></div>
                <div className="h-4 w-40 bg-slate-200 rounded-lg"></div>
            </div>
            <div className="h-10 w-10 bg-slate-200 rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-40 bg-slate-100 rounded-2xl"></div>)}
        </div>
    </div>
  );

  if (error) return <div className="p-8 text-center text-red-500 bg-red-50 rounded-xl m-4">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* 1. WELCOME HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Welcome back, <span className="text-indigo-600">{data.student_name}</span>! 👋
            </h1>
            <p className="text-slate-500 mt-1 text-sm font-medium flex items-center gap-2">
                <GraduationCap size={16} />
                {data.class_section}
            </p>
        </div>
        <div className="text-right hidden md:block">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today</p>
            <p className="text-lg font-bold text-slate-700">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
        </div>
      </div>

      {/* 2. STATS WIDGETS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Attendance Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Calendar size={20} /></div>
                    <h3 className="font-bold text-slate-700">Attendance</h3>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-slate-900">{data.attendance.percentage}%</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                        This Month
                    </span>
                </div>
                <p className="text-xs text-slate-400 mt-2 font-medium">
                    {data.attendance.absent} absences recorded
                </p>
            </div>
        </div>

        {/* Fees Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 ${data.fees.pending_amount > 0 ? 'bg-rose-50' : 'bg-blue-50'}`}></div>
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${data.fees.pending_amount > 0 ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
                        <CreditCard size={20} />
                    </div>
                    <h3 className="font-bold text-slate-700">Fee Status</h3>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900">
                        {data.fees.pending_amount > 0 ? `Rs. ${data.fees.pending_amount}` : "Clear"}
                    </span>
                </div>
                <p className={`text-xs mt-2 font-medium ${data.fees.pending_amount > 0 ? 'text-rose-500' : 'text-blue-500'}`}>
                    {data.fees.pending_amount > 0 ? "You have pending dues" : "No dues pending"}
                </p>
            </div>
        </div>

        {/* Teacher Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><User size={20} /></div>
                    <h3 className="font-bold text-slate-700">Class Teacher</h3>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-slate-900 truncate">{data.teacher}</span>
                </div>
                <p className="text-xs text-slate-400 mt-2 font-medium">
                    Head of {data.class_section}
                </p>
            </div>
        </div>
      </div>

      {/* 3. QUICK ACTIONS */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <button 
                onClick={() => navigate('/student/classroom')}
                className="group flex items-center justify-between p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-300 hover:shadow-md transition-all text-left"
            >
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <School size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">My Classroom</h3>
                        <p className="text-xs text-slate-500">View classmates & teacher</p>
                    </div>
                </div>
                <ArrowRight size={20} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
            </button>

            <button 
                onClick={() => navigate('/student/fee/challan')}
                className="group flex items-center justify-between p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-emerald-300 hover:shadow-md transition-all text-left"
            >
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <CreditCard size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Pay Fees</h3>
                        <p className="text-xs text-slate-500">Download fee voucher</p>
                    </div>
                </div>
                <ArrowRight size={20} className="text-slate-300 group-hover:text-emerald-600 transition-colors" />
            </button>

        </div>
      </div>

    </div>
  );
}
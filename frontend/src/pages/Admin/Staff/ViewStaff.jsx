import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js"; 
import { ArrowLeft, Edit, User, Mail, Calendar, Phone, Briefcase, BadgeCheck, Clock, DollarSign } from "lucide-react";

export default function ViewStaff() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get(`/admin/staff-attendance/list`)
      .then(res => {
        const staffList = Array.isArray(res.data) ? res.data : res.data.data || [];
        const foundStaff = staffList.find(s => s.id == id);
        if (foundStaff) {
          setStaff(foundStaff);
        } else {
          alert("Staff member not found.");
          navigate("/admin/staff/manage");
        }
      })
      .catch(err => {
        console.error("Error fetching staff:", err);
        alert("Could not load staff data.");
        navigate("/admin/staff/manage");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto font-sans text-slate-800 pb-12 animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-6 w-24 bg-slate-200 rounded"></div>
        <div className="h-10 w-32 bg-slate-200 rounded-xl"></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden h-[400px]">
            <div className="h-32 bg-slate-200"></div>
          </div>
        </div>
        <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 h-[400px]"></div>
        </div>
      </div>
    </div>
  );

  if (!staff) return <div className="p-10 text-center text-slate-500">Staff member not found.</div>;

  return (
    <div className="max-w-6xl mx-auto font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-slate-500 hover:text-slate-800 transition font-medium">
            <ArrowLeft size={20} className="mr-2" /> Back to List
        </button>
        <button onClick={() => navigate(`/admin/staff/edit/${id}`)} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 font-medium">
            <Edit size={18} /> Edit Staff
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden relative">
            <div className="h-32 bg-gradient-to-r from-indigo-600 to-indigo-700"></div>
            <div className="px-8 pb-8">
                <div className="relative -mt-12 mb-4 flex justify-between items-end">
                    <div className="w-24 h-24 bg-white p-1.5 rounded-2xl shadow-lg">
                        <div className="w-full h-full bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 text-3xl font-bold uppercase">
                            {staff.name?.charAt(0) || "S"}
                        </div>
                    </div>
                    <div className="mb-1">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-emerald-50 text-emerald-700 border-emerald-100">
                            <BadgeCheck size={14} className="mr-1.5" /> Active Staff
                        </span>
                    </div>
                </div>
                
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{staff.name}</h1>
                    <p className="text-slate-500 flex items-center gap-2 mt-1">
                        <Mail size={16} /> {staff.email}
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-100 pt-8">
                    <InfoItem icon={<Briefcase size={18}/>} label="Designation" value={staff.designation} />
                    <InfoItem icon={<Phone size={18}/>} label="Phone" value={staff.phone || "N/A"} />
                </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sticky top-8">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Briefcase size={20}/></div>
                    <h2 className="text-lg font-bold text-slate-800">Employment Info</h2>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Designation</label>
                        <div className="mt-2 flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <Briefcase size={18} className="text-indigo-500" />
                            <span className="font-semibold text-slate-700">{staff.designation}</span>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Phone</label>
                        <div className="mt-2 flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <Phone size={18} className="text-emerald-500" />
                            <span className="font-semibold text-slate-700">{staff.phone || "N/A"}</span>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</label>
                        <div className="mt-2 flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <Mail size={18} className="text-blue-500" />
                            <span className="font-mono font-medium text-slate-700 text-sm">{staff.email}</span>
                        </div>
                    </div>

                    <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-1">Monthly Salary</span>
                        <p className="text-2xl font-bold text-emerald-700">{staff.salary ? formatCurrency(staff.salary) : "N/A"}</p>
                    </div>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 text-slate-400">{icon}</div>
    <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-base font-medium text-slate-800 mt-0.5">{value || 'N/A'}</p>
    </div>
  </div>
);

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js"; 
import { 
  Save, Loader2, User, Mail, Phone, Briefcase, Calendar, DollarSign,
  ArrowLeft, RefreshCw 
} from "lucide-react";

export default function EditStaff() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    designation: "",
    phone: "",
    salary: "",
    joining_date: "",
    role: "staff"
  });

  const [originalData, setOriginalData] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await axiosClient.get("/admin/staff-attendance/list");
        const staffList = Array.isArray(res.data) ? res.data : res.data.data || [];
        const foundStaff = staffList.find(s => s.id == id);
        
        if (foundStaff) {
          setFormData({
            name: foundStaff.name || "",
            email: foundStaff.email || "",
            designation: foundStaff.designation || "",
            phone: foundStaff.phone || "",
            salary: foundStaff.salary || "",
            joining_date: foundStaff.joining_date || "",
            role: foundStaff.role || "staff"
          });
          setOriginalData({
            name: foundStaff.name || "",
            email: foundStaff.email || "",
            designation: foundStaff.designation || "",
            phone: foundStaff.phone || "",
            salary: foundStaff.salary || "",
            joining_date: foundStaff.joining_date || "",
            role: foundStaff.role || "staff"
          });
        } else {
          alert("Staff member not found.");
          navigate("/admin/staff/manage");
        }
      } catch (error) {
        console.error("Failed to load data", error);
        navigate("/admin/staff/manage");
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axiosClient.put(`/admin/staff/${id}`, formData);
      alert("Staff Updated Successfully!");
      navigate("/admin/staff/manage");
    } catch (error) {
      alert(error.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto pb-12 animate-pulse font-sans">
        <div className="mb-8">
            <div className="h-4 w-20 bg-slate-200 rounded mb-4"></div>
            <div className="h-8 w-48 bg-slate-200 rounded mb-2"></div>
            <div className="h-4 w-64 bg-slate-200 rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
                <div className="bg-white rounded-2xl border border-slate-200 h-[350px] p-8 space-y-6">
                    <div className="h-6 w-32 bg-slate-200 rounded"></div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="h-12 bg-slate-100 rounded-xl"></div>
                        <div className="h-12 bg-slate-100 rounded-xl"></div>
                        <div className="h-12 bg-slate-100 rounded-xl col-span-2"></div>
                    </div>
                </div>
            </div>
            <div className="lg:col-span-4 space-y-8">
                 <div className="bg-white rounded-2xl border border-slate-200 h-[400px] p-6 space-y-6">
                    <div className="h-6 w-24 bg-slate-200 rounded"></div>
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                 </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">
      
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition font-medium group">
        <ArrowLeft size={18} className="mr-1 group-hover:-translate-x-1 transition-transform" /> Back to Directory
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Edit Staff Profile</h1>
        <p className="text-slate-500 mt-1">Update information for <span className="font-semibold text-indigo-600">{formData.name}</span></p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <div className="lg:col-span-8 space-y-8">
                
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><User size={20}/></div>
                        <h2 className="text-lg font-bold text-slate-800">Personal Details</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                            <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email (Login ID)</label>
                            <input required name="email" type="email" value={formData.email} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Phone Number</label>
                            <input name="phone" type="tel" value={formData.phone} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Briefcase size={20}/></div>
                        <h2 className="text-lg font-bold text-slate-800">Employment Information</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Designation</label>
                            <input required name="designation" value={formData.designation} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">System Role</label>
                            <select name="role" value={formData.role} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium">
                                <option value="staff">Staff</option>
                                <option value="admin">Administrator</option>
                                <option value="teacher">Teacher</option>
                                <option value="accountant">Accountant</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Joining Date</label>
                            <input name="joining_date" type="date" value={formData.joining_date} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Monthly Salary</label>
                            <input required name="salary" type="number" value={formData.salary} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
                
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Briefcase size={20}/></div>
                        <h2 className="text-lg font-bold text-slate-800">Summary</h2>
                    </div>
                    <div className="space-y-5">
                        <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Name</span>
                            <p className="font-semibold text-slate-800">{formData.name || "N/A"}</p>
                        </div>

                        <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Designation</span>
                            <p className="font-semibold text-slate-800">{formData.designation || "N/A"}</p>
                        </div>

                        <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-1">Salary</span>
                            <p className="text-lg font-bold text-emerald-700">{formData.salary ? `PKR ${parseInt(formData.salary).toLocaleString()}` : "N/A"}</p>
                        </div>

                        <button type="submit" disabled={saving} className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-70">
                            {saving ? <Loader2 className="w-5 h-5 animate-spin"/> : <> <Save size={20}/> Save Changes </>}
                        </button>

                        <button type="button" onClick={() => window.location.reload()} className="w-full py-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium transition-colors flex items-center justify-center gap-2">
                            <RefreshCw size={16}/> Reset Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </form>
    </div>
  );
}

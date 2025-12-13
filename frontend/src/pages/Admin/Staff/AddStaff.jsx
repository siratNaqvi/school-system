import React, { useState } from "react";
import axiosClient from "../../../api/axiosClient";
import { 
  Save, Loader2, User, Calendar, Mail, Lock, Phone, Briefcase, 
  DollarSign, BadgeCheck, X, RefreshCw, Copy
} from "lucide-react";

export default function AddStaff() {
  const [loading, setLoading] = useState(false);
  
  // Success/Error State
  const [createdStaff, setCreatedStaff] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    // User Table
    name: "", 
    email: "", 
    password: "",
    role: "staff", // Default role set to 'staff'
    
    // Staff Profile Table
    designation: "", 
    phone: "", 
    salary: "",
    joining_date: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCreatedStaff(null);

    try {
      // Using axiosClient as per your project structure
      const res = await axiosClient.post("/admin/staff", formData);

      // Success
      setCreatedStaff(res.data.credentials);
      
      // Reset Form
      setFormData({
        name: "", email: "", password: "", role: "staff",
        designation: "", phone: "", salary: "", joining_date: ""
      });
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to add staff member.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // --- SKELETON LOADER ---
  if (loading && !createdStaff && !error) return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="flex justify-between items-center h-12">
           <div className="h-8 w-64 bg-slate-200 rounded-lg"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 h-[250px] p-8 space-y-6">
                    <div className="h-6 w-32 bg-slate-200 rounded"></div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="h-12 bg-slate-100 rounded-xl"></div>
                        <div className="h-12 bg-slate-100 rounded-xl"></div>
                    </div>
                </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
                 <div className="bg-white rounded-2xl border border-slate-200 h-[300px] p-6 space-y-6">
                    <div className="h-6 w-24 bg-slate-200 rounded"></div>
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                 </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
             <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
                <Briefcase size={20} />
             </div>
             Staff Onboarding
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">Register new teachers and staff members.</p>
        </div>
      </div>

      {/* --- SUCCESS ALERT --- */}
      {createdStaff && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-emerald-400/20 rounded-full blur-2xl"></div>
            <button onClick={() => setCreatedStaff(null)} className="absolute top-4 right-4 text-emerald-400 hover:text-emerald-700 transition"><X size={20}/></button>

            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 shadow-sm ring-4 ring-emerald-50/50">
                    <BadgeCheck size={32} strokeWidth={2} />
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h3 className="text-lg font-bold text-emerald-900">Staff Added Successfully!</h3>
                    <p className="text-emerald-800/80 text-sm mb-3">Account created. Please share these credentials:</p>
                    
                    <div className="flex flex-col sm:flex-row gap-3 text-sm">
                        <div className="px-4 py-2 bg-white rounded-lg border border-emerald-200/60 shadow-sm flex items-center gap-2">
                            <span className="font-bold text-emerald-500 uppercase text-[10px] tracking-wider">Email:</span>
                            <span className="font-mono font-medium text-emerald-900">{createdStaff.email}</span>
                        </div>
                        <div className="px-4 py-2 bg-white rounded-lg border border-emerald-200/60 shadow-sm flex items-center gap-2">
                            <span className="font-bold text-emerald-500 uppercase text-[10px] tracking-wider">Pass:</span>
                            <span className="font-mono font-bold text-emerald-900 tracking-wider">{createdStaff.password}</span>
                        </div>
                    </div>
                </div>
                <button 
                    onClick={() => {
                        navigator.clipboard.writeText(`Email: ${createdStaff.email}\nPassword: ${createdStaff.password}`);
                        alert("Copied!");
                    }}
                    className="flex-shrink-0 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all active:scale-95"
                >
                    <Copy size={16} /> Copy
                </button>
            </div>
        </div>
      )}

      {/* --- ERROR ALERT --- */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3 animate-shake shadow-sm">
          <div className="p-1.5 bg-red-100 rounded-full"><X size={16} /></div>
          <span className="font-medium text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT COLUMN: PERSONAL & CONTACT (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
                
                {/* ACCOUNT INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><User size={18} /></div>
                        <h2 className="font-bold text-slate-800 text-lg">Account Details</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                            <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium" placeholder="e.g. John Doe" />
                        </div>

                        <div className="space-y-1.5">
                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input required name="email" type="email" value={formData.email} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-400 text-sm font-medium" placeholder="staff@school.com" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Login Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input required name="password" type="password" value={formData.password} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-400 text-sm font-medium" placeholder="Secure password" />
                            </div>
                        </div>
                        
                         <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Contact Phone</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input name="phone" value={formData.phone} onChange={handleChange} type="tel" className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder-slate-400 text-sm font-medium" placeholder="+92 300 1234567" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN: PROFESSIONAL INFO (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
                
                {/* JOB INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
                    <div className="bg-indigo-600 px-6 py-4 flex items-center gap-3">
                        <Briefcase className="text-white/80" size={20} />
                        <h2 className="font-bold text-white text-lg">Employment Info</h2>
                    </div>
                    
                    <div className="p-6 space-y-5">
                        
                        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/50 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-indigo-800 uppercase tracking-wider ml-1">System Role</label>
                                <select name="role" value={formData.role} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm font-medium text-slate-700 cursor-pointer hover:border-indigo-300 transition-colors">
                                    <option value="staff">Staff</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-indigo-800 uppercase tracking-wider ml-1">Designation</label>
                                <input required name="designation" value={formData.designation} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm font-medium placeholder-indigo-300" placeholder="e.g. Senior Teacher" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Joining Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-3 w-4 h-4 text-slate-400" />
                                <input name="joining_date" type="date" value={formData.joining_date} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Salary</label>
                            <div className="relative group">
                                <DollarSign className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500" />
                                <input required name="salary" type="number" value={formData.salary} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all text-sm font-medium" placeholder="0.00" />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none text-sm mt-4"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <> <Save className="w-5 h-5"/> Save Staff Member </>}
                        </button>
                        
                        <button 
                            type="button"
                            onClick={() => {
                               setFormData({
                                 name: "", email: "", password: "", role: "staff", designation: "", phone: "", salary: "", joining_date: ""
                               });
                            }}
                            className="w-full py-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 text-sm"
                        >
                            <RefreshCw size={14}/> Reset Form
                        </button>
                    </div>
                </div>

            </div>
        </div>
      </form>
    </div>
  );
}
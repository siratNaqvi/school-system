import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient";
import { User, ArrowLeft, Save, AlertCircle, Phone, Mail, Loader2 } from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

export default function EditProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", dob: "", gender: "male" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axiosClient.get("/student/profile");
        const s = res.data; 
        setFormData({
          name: s.user?.name || "",
          email: s.user?.email || "",
          phone: s.parent_phone || "", 
          dob: s.dob ? s.dob.split("T")[0] : "",
          gender: s.gender || "male"
        });
      } catch {
        setError("Failed to load profile data");
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axiosClient.put("/student/profile", {
        email: formData.email,
        phone: formData.phone 
      });
      navigate("/student/profile");
    } catch {
      setError("Update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="flex justify-between items-center h-12">
            <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
            <div className="h-10 w-24 bg-slate-200 rounded-lg"></div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 h-[500px] p-8 space-y-8">
            <div className="h-6 w-32 bg-slate-200 rounded"></div>
             <div className="space-y-4">
                <div className="h-12 bg-slate-100 rounded-xl"></div>
                <div className="h-12 bg-slate-100 rounded-xl"></div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                    <div className="h-12 bg-slate-100 rounded-xl"></div>
                </div>
             </div>
        </div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8 font-sans text-slate-800 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
             <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
                 <User size={18} />
             </div>
             Edit Profile
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">Update your contact information.</p>
        </div>
        <button onClick={() => navigate("/student/profile")} className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium rounded-xl flex items-center gap-2 transition-colors shadow-sm text-sm">
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3 animate-shake shadow-sm">
             <div className="p-1.5 bg-red-100 rounded-full"><AlertCircle size={16} /></div>
             <span className="font-medium text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
        
        {/* Read Only Fields - Header Removed */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                <input type="text" value={formData.name} readOnly className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-500 cursor-not-allowed text-sm font-medium focus:outline-none" />
            </div>
            <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Date of Birth</label>
                <input type="date" value={formData.dob} readOnly className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-slate-500 cursor-not-allowed text-sm font-medium focus:outline-none" />
            </div>
        </div>

        <div className="space-y-6 pt-2">
            <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address *</label>
                <div className="relative group">
                    <Mail className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-slate-400 text-sm font-medium text-slate-700" />
                </div>
            </div>

            <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Parent Phone *</label>
                <div className="relative group">
                    <Phone className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input required type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-slate-400 text-sm font-medium text-slate-700" />
                </div>
            </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
             <button 
                type="submit" 
                disabled={saving} 
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-sm"
             >
              {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save size={18} />} 
              {saving ? "Saving..." : "Save Changes"}
            </button>
        </div>

      </form>
    </motion.div>
  );
}
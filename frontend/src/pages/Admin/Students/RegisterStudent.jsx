import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient";
import { 
  Save, Loader2, User, Calendar, Mail, Hash, BookOpen, Phone, Users, School, 
  ChevronRight, CheckCircle, Copy, X, RefreshCw, BadgeCheck 
} from "lucide-react";

export default function RegisterStudent() {
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [filteredSections, setFilteredSections] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  
  // Success State
  const [createdStudent, setCreatedStudent] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "", email: "", admission_number: "", section_id: "",
    parent_name: "", parent_phone: "", dob: "", gender: "male"
  });

  useEffect(() => {
    const init = async () => {
        try {
            const res = await axiosClient.get("/admin/classes");
            setClasses(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            // Artificial delay for smooth skeleton transition
            setTimeout(() => setLoading(false), 300);
        }
    };
    init();
  }, []);

  const handleClassChange = (e) => {
    const classId = e.target.value;
    setSelectedClass(classId);
    const selectedClassObj = classes.find(c => c.id == classId);
    setFilteredSections(selectedClassObj ? selectedClassObj.sections : []);
    setFormData({ ...formData, section_id: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCreatedStudent(null);

    try {
      const res = await axiosClient.post("/admin/students", formData);
      setCreatedStudent(res.data.credentials);
      
      setFormData({
        name: "", email: "", admission_number: "", section_id: "",
        parent_name: "", parent_phone: "", dob: "", gender: "male"
      });
      setSelectedClass("");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center h-12">
            <div className="h-8 w-64 bg-slate-200 rounded-lg"></div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Skeleton */}
            <div className="lg:col-span-8 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 h-[400px] p-8 space-y-6">
                    <div className="h-6 w-32 bg-slate-200 rounded"></div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="h-12 bg-slate-100 rounded-xl"></div>
                        <div className="h-12 bg-slate-100 rounded-xl"></div>
                        <div className="h-12 bg-slate-100 rounded-xl col-span-2"></div>
                    </div>
                </div>
            </div>
            {/* Right Skeleton */}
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
                <School size={20} />
             </div>
             Student Admission
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">Enroll new students and generate credentials.</p>
        </div>
      </div>

      {/* --- SUCCESS ALERT --- */}
      {createdStudent && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-emerald-400/20 rounded-full blur-2xl"></div>
            <button onClick={() => setCreatedStudent(null)} className="absolute top-4 right-4 text-emerald-400 hover:text-emerald-700 transition"><X size={20}/></button>

            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 shadow-sm ring-4 ring-emerald-50/50">
                    <BadgeCheck size={32} strokeWidth={2} />
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h3 className="text-lg font-bold text-emerald-900">Registration Successful!</h3>
                    <p className="text-emerald-800/80 text-sm mb-3">Student account created. Save these details:</p>
                    
                    <div className="flex flex-col sm:flex-row gap-3 text-sm">
                        <div className="px-4 py-2 bg-white rounded-lg border border-emerald-200/60 shadow-sm flex items-center gap-2">
                            <span className="font-bold text-emerald-500 uppercase text-[10px] tracking-wider">Email:</span>
                            <span className="font-mono font-medium text-emerald-900">{createdStudent.email}</span>
                        </div>
                        <div className="px-4 py-2 bg-white rounded-lg border border-emerald-200/60 shadow-sm flex items-center gap-2">
                            <span className="font-bold text-emerald-500 uppercase text-[10px] tracking-wider">Pass:</span>
                            <span className="font-mono font-bold text-emerald-900 tracking-wider">{createdStudent.password}</span>
                        </div>
                    </div>
                </div>
                <button 
                    onClick={() => {
                        navigator.clipboard.writeText(`Email: ${createdStudent.email}\nPassword: ${createdStudent.password}`);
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
            
            {/* LEFT COLUMN: DATA ENTRY (8 Cols) */}
            <div className="lg:col-span-8 space-y-6">
                
                {/* PERSONAL INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><User size={18} /></div>
                        <h2 className="font-bold text-slate-800 text-lg">Personal Details</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                            <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm font-medium" placeholder="e.g. Johnathan Doe" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Date of Birth</label>
                            <input required name="dob" type="date" value={formData.dob} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-medium" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Gender</label>
                            <div className="flex gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
                                {['male', 'female'].map((g) => (
                                    <label key={g} className={`flex-1 text-center cursor-pointer py-1.5 rounded-lg text-sm font-medium transition-all ${formData.gender === g ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700'}`}>
                                        <input type="radio" name="gender" value={g} checked={formData.gender === g} onChange={handleChange} className="hidden"/>
                                        <span className="capitalize">{g}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input required name="email" type="email" value={formData.email} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-slate-400 text-sm font-medium" placeholder="student.name@school.com" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* GUARDIAN INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                        <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><Users size={18} /></div>
                        <h2 className="font-bold text-slate-800 text-lg">Guardian Information</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Parent Name</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input required name="parent_name" value={formData.parent_name} onChange={handleChange} type="text" className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder-slate-400 text-sm font-medium" placeholder="Guardian Name" />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Phone Number</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input required name="parent_phone" value={formData.parent_phone} onChange={handleChange} type="tel" className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder-slate-400 text-sm font-medium" placeholder="+1 234 567 890" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN: ACADEMIC & ACTIONS (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
                
                {/* ACADEMIC ASSIGNMENT */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
                    <div className="bg-indigo-600 px-6 py-4 flex items-center gap-3">
                        <School className="text-white/80" size={20} />
                        <h2 className="font-bold text-white text-lg">Academic Info</h2>
                    </div>
                    
                    <div className="p-6 space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Admission ID</label>
                            <div className="relative group">
                                <Hash className="absolute left-4 top-3 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input required name="admission_number" value={formData.admission_number} onChange={handleChange} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono font-bold text-slate-700" placeholder="2025-001" />
                            </div>
                        </div>

                        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/50 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-indigo-800 uppercase tracking-wider ml-1">Select Class</label>
                                <div className="relative">
                                    <BookOpen className="absolute left-4 top-3 w-4 h-4 text-indigo-400" />
                                    <select value={selectedClass} onChange={handleClassChange} className="w-full pl-11 pr-8 py-2.5 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm font-medium text-slate-700 appearance-none cursor-pointer hover:border-indigo-300 transition-colors">
                                        <option value="">Select Class...</option>
                                        {classes.map((cls) => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                                    </select>
                                    <ChevronRight className="absolute right-4 top-3 w-4 h-4 text-indigo-400 pointer-events-none" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-indigo-800 uppercase tracking-wider ml-1">Select Section</label>
                                <div className="relative">
                                    <Users className="absolute left-4 top-3 w-4 h-4 text-indigo-400" />
                                    <select required name="section_id" value={formData.section_id} onChange={handleChange} className="w-full pl-11 pr-8 py-2.5 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm font-medium text-slate-700 appearance-none cursor-pointer hover:border-indigo-300 transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200" disabled={!selectedClass}>
                                        <option value="">{selectedClass ? "Select Section..." : "Wait for Class"}</option>
                                        {filteredSections.map((sec) => <option key={sec.id} value={sec.id}>{sec.name}</option>)}
                                    </select>
                                    <ChevronRight className="absolute right-4 top-3 w-4 h-4 text-indigo-400 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none text-sm"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <> <Save className="w-5 h-5"/> Confirm Admission </>}
                        </button>
                        
                        <button 
                            type="button"
                            onClick={() => {
                               setFormData({ name: "", email: "", admission_number: "", section_id: "", parent_name: "", parent_phone: "", dob: "", gender: "male" });
                               setSelectedClass("");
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
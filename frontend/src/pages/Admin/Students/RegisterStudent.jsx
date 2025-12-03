import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient"; // FIX: Removed .js extension
import { 
  Save, Loader2, User, Calendar, Mail, Hash, BookOpen, Phone, Users, School, 
  ChevronRight, CheckCircle, Copy, X, RefreshCw, ShieldCheck, BadgeCheck
} from "lucide-react";

export default function RegisterStudent() {
  const [loading, setLoading] = useState(false);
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
    axiosClient.get("/admin/classes").then((res) => {
      setClasses(res.data);
    }).catch(err => console.error("Failed to load classes", err));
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

  return (
    <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800">
      
      {/* --- PAGE HEADER --- */}
      <div className="mb-10 border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
           <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-600/20">
              <User size={28} strokeWidth={2.5} />
           </div>
           New Student Admission
        </h1>
        <p className="text-slate-500 mt-3 text-base ml-1 max-w-2xl leading-relaxed">
          Complete the form below to enroll a new student. The system will automatically generate a unique 
          student ID and secure login credentials upon submission.
        </p>
      </div>

      {/* --- SUCCESS ALERT (CREDENTIALS) --- */}
      {createdStudent && (
        <div className="mb-10 bg-emerald-50 border border-emerald-200 rounded-2xl p-1 animate-in fade-in slide-in-from-top-4 shadow-sm">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 relative">
                <button onClick={() => setCreatedStudent(null)} className="absolute top-4 right-4 text-emerald-400 hover:text-emerald-700 transition"><X size={20}/></button>

                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-shrink-0 p-5 bg-emerald-100 text-emerald-600 rounded-full shadow-inner ring-4 ring-emerald-50/50">
                        <BadgeCheck size={40} strokeWidth={2} />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h3 className="text-xl font-bold text-emerald-900">Registration Complete!</h3>
                        <p className="text-emerald-800/80 text-sm mt-1">The student profile is active. Please save these login details.</p>
                        
                        <div className="flex flex-col sm:flex-row gap-4 mt-6">
                            <div className="px-5 py-3 bg-white rounded-xl border border-emerald-200/60 shadow-sm">
                                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-widest block mb-1">Login Email</span>
                                <div className="font-mono text-lg text-emerald-950 font-medium flex items-center gap-2">
                                    {createdStudent.email}
                                </div>
                            </div>
                            <div className="px-5 py-3 bg-white rounded-xl border border-emerald-200/60 shadow-sm">
                                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-widest block mb-1">Auto Password</span>
                                <div className="font-mono text-lg text-emerald-950 font-bold tracking-wider flex items-center gap-2">
                                    {createdStudent.password}
                                </div>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => {
                            navigator.clipboard.writeText(`Email: ${createdStudent.email}\nPassword: ${createdStudent.password}`);
                            alert("Copied!");
                        }}
                        className="flex-shrink-0 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition-transform active:scale-95"
                    >
                        <Copy size={18} /> Copy to Clipboard
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* --- ERROR ALERT --- */}
      {error && (
        <div className="p-4 rounded-xl mb-8 bg-red-50 border border-red-100 text-red-700 flex items-center gap-3 animate-shake shadow-sm">
          <div className="p-2 bg-red-100 rounded-full"><X size={16} /></div>
          <span className="font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* --- LEFT COLUMN: DATA ENTRY (8 Cols) --- */}
            <div className="lg:col-span-8 space-y-8">
                
                {/* SECTION 1: PERSONAL INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                            <User size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">Personal Details</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Full Name</label>
                            <input required name="name" value={formData.name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-medium" placeholder="e.g. Johnathan Doe" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Date of Birth</label>
                            <input required name="dob" type="date" value={formData.dob} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Gender</label>
                            <div className="flex gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                                {['male', 'female', 'other'].map((g) => (
                                    <label key={g} className={`flex-1 text-center cursor-pointer py-2 rounded-lg text-sm font-medium transition-all ${formData.gender === g ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700'}`}>
                                        <input type="radio" name="gender" value={g} checked={formData.gender === g} onChange={handleChange} className="hidden"/>
                                        <span className="capitalize">{g}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address (Login ID)</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input required name="email" type="email" value={formData.email} onChange={handleChange} className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-slate-400 font-medium" placeholder="student@school.com" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* SECTION 2: GUARDIAN INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                            <Users size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800">Guardian Information</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Parent Name</label>
                            <input required name="parent_name" value={formData.parent_name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all font-medium" placeholder="Guardian Name" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Contact Number</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-3.5 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input required name="parent_phone" value={formData.parent_phone} onChange={handleChange} type="tel" className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all font-medium" placeholder="+1 234 567 890" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- RIGHT COLUMN: ACADEMIC & ACTIONS (4 Cols) --- */}
            <div className="lg:col-span-4 space-y-8">
                
                {/* SECTION 3: ACADEMIC ASSIGNMENT */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-8">
                    <div className="bg-indigo-600 px-6 py-5 flex items-center gap-3">
                        <School className="text-white/80" size={20} />
                        <h2 className="font-bold text-white">Academic Assignment</h2>
                    </div>
                    
                    <div className="p-6 space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Admission ID</label>
                            <div className="relative group">
                                <Hash className="absolute left-4 top-3.5 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input required name="admission_number" value={formData.admission_number} onChange={handleChange} className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono font-medium text-slate-700" placeholder="2025-001" />
                            </div>
                        </div>

                        <div className="p-5 bg-indigo-50 rounded-xl border border-indigo-100 space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-indigo-800 uppercase tracking-wider ml-1">Select Class</label>
                                <div className="relative">
                                    <BookOpen className="absolute left-4 top-3.5 w-4 h-4 text-indigo-400" />
                                    <select value={selectedClass} onChange={handleClassChange} className="w-full pl-11 pr-4 py-3 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium text-slate-700 appearance-none cursor-pointer hover:border-indigo-300 transition-colors">
                                        <option value="">Select Class...</option>
                                        {classes.map((cls) => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                                    </select>
                                    <ChevronRight className="absolute right-4 top-3.5 w-4 h-4 text-indigo-400 pointer-events-none" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-indigo-800 uppercase tracking-wider ml-1">Select Section</label>
                                <div className="relative">
                                    <Users className="absolute left-4 top-3.5 w-4 h-4 text-indigo-400" />
                                    <select required name="section_id" value={formData.section_id} onChange={handleChange} className="w-full pl-11 pr-4 py-3 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium text-slate-700 appearance-none cursor-pointer hover:border-indigo-300 transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200" disabled={!selectedClass}>
                                        <option value="">{selectedClass ? "Select Section..." : "Wait for Class"}</option>
                                        {filteredSections.map((sec) => <option key={sec.id} value={sec.id}>{sec.name}</option>)}
                                    </select>
                                    <ChevronRight className="absolute right-4 top-3.5 w-4 h-4 text-indigo-400 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <> <Save className="w-5 h-5"/> Confirm Admission </>}
                        </button>
                        
                        <button 
                            type="button"
                            onClick={() => {
                               setFormData({ name: "", email: "", admission_number: "", section_id: "", parent_name: "", parent_phone: "", dob: "", gender: "male" });
                               setSelectedClass("");
                            }}
                            className="w-full py-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <RefreshCw size={16}/> Reset Form
                        </button>
                    </div>
                </div>

            </div>
        </div>
      </form>
    </div>
  );
}
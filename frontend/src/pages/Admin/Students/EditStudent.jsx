import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js"; 
import { 
  Save, Loader2, User, Calendar, Mail, Hash, BookOpen, Phone, Users, School, 
  ChevronRight, ArrowLeft, RefreshCw 
} from "lucide-react";

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [classes, setClasses] = useState([]);
  const [filteredSections, setFilteredSections] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const [formData, setFormData] = useState({
    name: "", email: "", admission_number: "", section_id: "",
    parent_name: "", parent_phone: "", dob: "", gender: "male"
  });

  // 1. Fetch Data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [classRes, studentRes] = await Promise.all([
            axiosClient.get("/admin/classes"),
            axiosClient.get(`/admin/students/${id}`)
        ]);

        const classData = classRes.data;
        const student = studentRes.data;

        setClasses(classData);
        
        // Pre-fill Form
        setFormData({
            name: student.user.name,
            email: student.user.email,
            admission_number: student.admission_number,
            section_id: student.section_id,
            parent_name: student.parent_name,
            parent_phone: student.parent_phone,
            dob: student.dob,
            gender: student.gender
        });

        // Handle Section Logic
        if (student.section && student.section.school_class_id) {
            const clsId = student.section.school_class_id;
            setSelectedClass(clsId);
            const cls = classData.find(c => c.id == clsId);
            setFilteredSections(cls ? cls.sections : []);
        }

      } catch (error) {
        console.error("Failed to load data", error);
        navigate("/admin/students/list");
      } finally {
        // Artificial delay to prevent flickering on fast connections
        setTimeout(() => setLoading(false), 300);
      }
    };
    loadData();
  }, [id, navigate]);

  // Handle Class Change
  const handleClassChange = (e) => {
    const classId = e.target.value;
    setSelectedClass(classId);
    const cls = classes.find(c => c.id == classId);
    setFilteredSections(cls ? cls.sections : []);
    setFormData({ ...formData, section_id: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axiosClient.put(`/admin/students/${id}`, formData);
      alert("Student Updated Successfully!");
      navigate("/admin/students/list");
    } catch (error) {
      alert(error.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-5xl mx-auto pb-12 animate-pulse font-sans">
        {/* Header Skeleton */}
        <div className="mb-8">
            <div className="h-4 w-20 bg-slate-200 rounded mb-4"></div>
            <div className="h-8 w-48 bg-slate-200 rounded mb-2"></div>
            <div className="h-4 w-64 bg-slate-200 rounded"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Skeleton */}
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
            {/* Right Skeleton */}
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
        <h1 className="text-2xl font-bold text-slate-900">Edit Student Profile</h1>
        <p className="text-slate-500 mt-1">Update information for <span className="font-semibold text-blue-600">{formData.name}</span></p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN */}
            <div className="lg:col-span-8 space-y-8">
                
                {/* PERSONAL INFO */}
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
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Date of Birth</label>
                            <input required name="dob" type="date" value={formData.dob} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Gender</label>
                            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium">
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email (Login ID)</label>
                            <input required name="email" type="email" value={formData.email} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium" />
                        </div>
                    </div>
                </div>

                {/* GUARDIAN INFO */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Users size={20}/></div>
                        <h2 className="text-lg font-bold text-slate-800">Guardian Information</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Parent Name</label>
                            <input required name="parent_name" value={formData.parent_name} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-medium" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Phone Number</label>
                            <input required name="parent_phone" value={formData.parent_phone} onChange={handleChange} type="tel" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-medium" />
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-4 space-y-8">
                
                {/* ACADEMIC */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><School size={20}/></div>
                        <h2 className="text-lg font-bold text-slate-800">Academic</h2>
                    </div>
                    <div className="space-y-5">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Admission No.</label>
                            <div className="mt-1 relative"><Hash size={16} className="absolute left-3 top-3.5 text-slate-400"/><input required name="admission_number" value={formData.admission_number} onChange={handleChange} className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none font-mono font-medium text-slate-700" /></div>
                        </div>
                        
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Class</label>
                            <select value={selectedClass} onChange={handleClassChange} className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer">
                                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Section</label>
                            <select name="section_id" value={formData.section_id} onChange={handleChange} className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer">
                                {filteredSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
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
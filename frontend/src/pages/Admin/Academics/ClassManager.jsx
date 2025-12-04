import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient"; // FIX: Standard import without extension
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Plus, Loader2, BookOpen, Pencil, Trash2, Layers, GraduationCap, X, AlertCircle 
} from "lucide-react";

export default function ClassManager() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [className, setClassName] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  // 1. Fetch Data
  const fetchClasses = async () => {
    try {
      const res = await axiosClient.get("/admin/classes");
      setClasses(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      // Artificial delay for smooth skeleton transition
      setTimeout(() => setLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchClasses();
    if (location.pathname.includes("/add")) {
        openAddModal();
    }
  }, [location.pathname]);

  // 2. Handlers
  const openAddModal = () => {
    setClassName("");
    setIsEditing(false);
    setCurrentId(null);
    setShowModal(true);
  };

  const openEditModal = (cls) => {
    setClassName(cls.name);
    setCurrentId(cls.id);
    setIsEditing(true);
    setShowModal(true);
  };

  const closeModal = () => {
      setShowModal(false);
      if (location.pathname.includes("/add")) {
          navigate("/admin/classes");
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!className.trim()) return;
    setSubmitting(true);

    try {
      if (isEditing) {
        await axiosClient.put(`/admin/classes/${currentId}`, { name: className });
      } else {
        await axiosClient.post("/admin/classes", { name: className });
      }
      
      await fetchClasses();
      closeModal();
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed. Name might be duplicate.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, sectionCount) => {
    if (sectionCount > 0) {
        alert("Cannot delete this class because it has active sections linked to it.");
        return;
    }
    
    if (!confirm("Are you sure you want to delete this class?")) return;
    
    try {
        await axiosClient.delete(`/admin/classes/${id}`);
        fetchClasses();
    } catch (error) {
        alert(error.response?.data?.message || "Failed to delete class");
    }
  };

  const totalClasses = classes.length;
  const totalSections = classes.reduce((acc, curr) => acc + (curr.sections_count || curr.sections?.length || 0), 0);

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center h-12">
            <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
            <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
        </div>
        
        {/* Stats Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-24 bg-slate-200 rounded-2xl"></div>
            <div className="h-24 bg-slate-200 rounded-2xl"></div>
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
                <div key={i} className="h-40 bg-slate-200 rounded-2xl"></div>
            ))}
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
                <BookOpen size={20} />
            </div>
            Class Management
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">Configure the grade levels and hierarchy of your school.</p>
        </div>
        <button 
          onClick={openAddModal} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all active:scale-95 text-sm font-medium"
        >
          <Plus size={16} /> Add New Class
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <GraduationCap size={24} />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Total Classes</p>
                <h3 className="text-2xl font-bold text-slate-900">{totalClasses}</h3>
            </div>
         </div>
         <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <Layers size={24} />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Active Sections</p>
                <h3 className="text-2xl font-bold text-slate-900">{totalSections}</h3>
            </div>
         </div>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {classes.map((cls) => (
          <div key={cls.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between">
            
            {/* Card Top */}
            <div className="p-6 flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grade Level</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{cls.name}</h3>
                </div>
                {/* Actions */}
                <div className="flex gap-2">
                    <button 
                        onClick={() => openEditModal(cls)} 
                        className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Edit Name"
                    >
                        <Pencil size={16}/>
                    </button>
                    <button 
                        onClick={() => handleDelete(cls.id, cls.sections?.length || 0)} 
                        className={`p-1.5 rounded-lg transition-colors ${
                            (cls.sections?.length || 0) > 0 
                            ? "text-slate-300 bg-slate-50 cursor-not-allowed" 
                            : "text-red-600 bg-red-50 hover:bg-red-100"
                        }`}
                        disabled={(cls.sections?.length || 0) > 0}
                    >
                        <Trash2 size={16}/>
                    </button>
                </div>
            </div>
            
            {/* Card Bottom (Sections List) */}
            <div className="px-6 pb-6">
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3 border-t border-slate-100 pt-4">
                    <Layers size={16} className="text-slate-400" />
                    <span className="font-medium">{cls.sections?.length || 0} Sections</span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {cls.sections && cls.sections.length > 0 ? (
                        cls.sections.map(sec => (
                            <span key={sec.id} className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-md border border-slate-200">
                                {sec.name}
                            </span>
                        ))
                    ) : (
                        <div className="flex items-center gap-2 text-xs text-orange-400 bg-orange-50 px-3 py-1 rounded-lg w-full">
                            <AlertCircle size={12} /> No sections created yet
                        </div>
                    )}
                </div>
            </div>
          </div>
        ))}
        
        {/* Add Button Card */}
        <button 
            onClick={openAddModal}
            className="border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-8 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all group min-h-[200px]"
        >
            <div className="p-4 rounded-full bg-slate-100 group-hover:bg-indigo-100 transition-colors mb-3">
                <Plus size={28} />
            </div>
            <span className="font-semibold">Create New Class</span>
        </button>
      </div>

      {/* --- MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-lg text-slate-800">{isEditing ? "Edit Class Name" : "Create New Class"}</h3>
                    <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 transition"><X size={20}/></button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Class Name</label>
                        <div className="relative group">
                            <BookOpen className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input 
                                autoFocus
                                type="text" 
                                required
                                placeholder="e.g. Grade 10"
                                value={className}
                                onChange={(e) => setClassName(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-900"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={closeModal} className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2 disabled:opacity-70">
                            {submitting ? <Loader2 className="animate-spin w-5 h-5" /> : (isEditing ? "Save Changes" : "Create Class")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

    </div>
  );
}
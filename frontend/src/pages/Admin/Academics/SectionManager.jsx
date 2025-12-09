import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient";
import { 
  Plus, Pencil, Trash2, X, GraduationCap, AlertCircle, User, BookOpen 
} from "lucide-react";

export default function SectionManager() {
  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    school_class_id: "",
    class_teacher_id: ""
  });

  // 1. Fetch Data
  const fetchData = async () => {
    setLoading(true);
    let secData = [];
    let classData = [];
    let teachData = [];

    try {
      const secRes = await axiosClient.get("/admin/sections");
      secData = secRes.data?.data ?? secRes.data;
    } catch (err) { console.error("Sections failed", err); }

    try {
      const classRes = await axiosClient.get("/admin/classes");
      classData = classRes.data?.data ?? classRes.data;
    } catch (err) { console.error("Classes failed", err); }

    try {
      const teachRes = await axiosClient.get("/admin/teachers");
      teachData = teachRes.data?.data ?? teachRes.data;
      // Deduplicate teachers by id in case API returns duplicates
      if (Array.isArray(teachData)) {
        const uniqueMap = new Map();
        teachData.forEach(t => {
          const key = Number(t.id);
          if (!uniqueMap.has(key)) uniqueMap.set(key, t);
        });
        teachData = Array.from(uniqueMap.values());
      }
    } catch (err) { console.error("Teachers failed", err); }

    // Enrich sections: if API did not include nested `class_teacher`, try to lookup from teachers list
    const enrichedSections = (secData || []).map(s => {
      if (s.class_teacher) return s;
      const tid = s.class_teacher_id ?? s.class_teacher?.id;
      if (!tid) return s;
      const found = (teachData || []).find(t => Number(t.id) === Number(tid));
      if (!found) return s;
      return { ...s, class_teacher: found };
    });

    setSections(enrichedSections);
    setClasses(classData || []);
    setTeachers(teachData || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getAvailableTeachers = () => {
    const assignedTeacherIds = sections
      .filter(sec => sec.id !== currentId)
<<<<<<< HEAD
      .map(sec => sec.class_teacher_id ?? sec.class_teacher?.id)
      .filter(id => id !== null && id !== undefined)
      .map(id => Number(id));

    // If editing, exclude the current teacher from the available list to avoid duplicate option
    const currentTeacherId = isEditing && formData.class_teacher_id ? Number(formData.class_teacher_id) : null;

    return teachers.filter(t => {
      const tid = Number(t.id);
      if (currentTeacherId !== null && tid === currentTeacherId) return false;
      return !assignedTeacherIds.includes(tid);
    });
  };

  // Helper to produce a readable teacher name from different possible shapes
  const getTeacherName = (t) => {
    if (!t) return "Unknown";
    return t.user?.name || t.name || [t.first_name, t.last_name].filter(Boolean).join(" ") || "Unknown";
  };

  // Resolve teacher for a section: prefer nested relation, otherwise lookup by id
  const getSectionTeacher = (sec) => {
    if (!sec) return null;
    if (sec.class_teacher) return sec.class_teacher;
    const id = sec.class_teacher_id ?? sec.class_teacher?.id;
    if (!id) return null;
    return teachers.find(t => Number(t.id) === Number(id)) || null;
=======
      .map(sec => sec.class_teacher_id)
      .filter(id => id !== null);

    return teachers.filter(t => !assignedTeacherIds.includes(t.id));
>>>>>>> d3ee93fab28e56ce395cf7e977b3e837437d570b
  };

  // 2. Handlers
  const closeModal = () => {
    setShowModal(false);
    setCurrentId(null);
    setIsEditing(false);
    setFormData({ name: "", school_class_id: "", class_teacher_id: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { 
        ...formData, 
        class_teacher_id: formData.class_teacher_id ? Number(formData.class_teacher_id) : null 
      };

      // Frontend validation: prevent assigning same teacher to multiple sections
      if (payload.class_teacher_id) {
        const duplicate = sections.find(s => (
          Number(s.id) !== Number(currentId) &&
          Number(s.class_teacher_id ?? s.class_teacher?.id) === Number(payload.class_teacher_id)
        ));

        if (duplicate) {
          alert("This teacher is already assigned to another section. Please choose a different teacher.");
          return;
        }
      }

      if (isEditing) {
        // FIX: Added backticks (`) around the URL string
        await axiosClient.put(`/admin/sections/${currentId}`, payload);
      } else {
        await axiosClient.post("/admin/sections", payload);
      }
      
      // close and reset modal state
      closeModal();
      // refresh lists
      await fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure? This will remove the section.")) return;
    try {
      // FIX: Added backticks (`) around the URL string
      await axiosClient.delete(`/admin/sections/${id}`);
      fetchData();
    } catch (error) {
      alert("Failed to delete section.");
    }
  };

  const openAddModal = () => {
    setFormData({ name: "", school_class_id: "", class_teacher_id: "" });
    setIsEditing(false);
    setCurrentId(null);
    setShowModal(true);
  };

  const openEditModal = (sec) => {
    setFormData({
      name: sec.name,
      school_class_id: sec.school_class_id,
      // store as string for controlled select so value types match
      class_teacher_id: sec.class_teacher_id ? String(sec.class_teacher_id) : ""
    });
    setCurrentId(sec.id);
    setIsEditing(true);
    setShowModal(true);
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans text-slate-800 pb-12 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center h-12">
            <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
            <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
        </div>
        {/* Table Skeleton */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {[1,2,3,4,5].map(i => (
                <div key={i} className="flex items-center p-4 border-b border-slate-100 gap-4">
                    <div className="h-4 w-1/4 bg-slate-100 rounded"></div>
                    <div className="h-4 w-1/4 bg-slate-100 rounded"></div>
                    <div className="h-4 w-1/4 bg-slate-100 rounded"></div>
                    <div className="h-8 w-20 bg-slate-100 rounded ml-auto"></div>
                </div>
            ))}
        </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
                <GraduationCap size={20} />
            </div>
            Section Management
          </h1>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all active:scale-95 text-sm font-medium"
        >
          <Plus size={16} /> Add Section
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase text-xs border-b border-slate-200">
                <tr>
                <th className="px-6 py-4">Class Level</th>
                <th className="px-6 py-4">Section Name</th>
                <th className="px-6 py-4">Class Teacher</th>
                <th className="px-6 py-4 text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {sections.length > 0 ? sections.map((sec) => (
                <tr key={sec.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                        <BookOpen size={16} className="text-slate-400" />
                        {sec.school_class?.name || <span className="text-red-400">Deleted Class</span>}
                    </td>
                    <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                            {sec.name}
                        </span>
                    </td>
                    <td className="px-6 py-4">
<<<<<<< HEAD
                      {(() => {
                        const teacher = getSectionTeacher(sec);
                        if (teacher) {
                          const name = getTeacherName(teacher);
                          return (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                {name?.charAt(0)}
                              </div>
                              <span className="text-slate-700 font-medium">{name}</span>
=======
                    {sec.class_teacher ? (
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                {sec.class_teacher.user?.name?.charAt(0)}
>>>>>>> d3ee93fab28e56ce395cf7e977b3e837437d570b
                            </div>
                          );
                        }

                        return (
                          <span className="text-slate-400 italic text-xs flex items-center gap-1">
                            <AlertCircle size={12}/> Unassigned
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                            <button 
                                onClick={() => openEditModal(sec)}
                                className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                title="Edit"
                            >
                                <Pencil size={16} />
                            </button>
                            <button 
                                onClick={() => handleDelete(sec.id)}
                                className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </td>
                </tr>
                )) : (
                <tr>
                    <td colSpan="4" className="p-10 text-center text-slate-400">
                        No sections found. Click "Add Section" to start.
                    </td>
                </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      {/* --- MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 transform transition-all">
            
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800">
                {isEditing ? "Edit Section" : "Create New Section"}
              </h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              
              {/* Class Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Class Level</label>
                <select 
                    required
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-700 cursor-pointer"
                    value={formData.school_class_id}
                    onChange={(e) => setFormData({...formData, school_class_id: e.target.value})}
                >
                    <option value="">Select Class...</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={String(cls.id)}>{cls.name}</option>
                    ))}
                </select>
              </div>

              {/* Section Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Section Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. A, Blue, Boys"
                  className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 placeholder-slate-400"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              {/* Teacher Select (FILTERED) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Class Teacher</label>
                <select 
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-700 cursor-pointer"
                    value={formData.class_teacher_id}
                    onChange={(e) => setFormData({...formData, class_teacher_id: e.target.value})}
                >
                    <option value="">-- Unassigned --</option>
                    
                    {/* Show currently assigned teacher first (if editing) */}
                    {isEditing && formData.class_teacher_id !== "" && (
                      (() => {
                        const current = teachers.find(t => Number(t.id) === Number(formData.class_teacher_id));
                        return current ? (
                          <option value={String(current.id)}>
                            {getTeacherName(current)} (Current)
                          </option>
                        ) : null;
                      })()
                    )}

                    {/* Show only AVAILABLE teachers */}
                    {getAvailableTeachers().map(t => (
                      <option key={t.id} value={String(t.id)}>
                        {getTeacherName(t)}{t.designation ? ` (${t.designation})` : null}
                      </option>
                    ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1 ml-1">
                   *Only unassigned teachers are shown.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                    type="button" 
                    onClick={closeModal}
                    className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button 
                    type="submit"
                    className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20"
                >
                  {isEditing ? "Save Changes" : "Create Section"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
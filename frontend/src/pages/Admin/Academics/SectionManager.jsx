import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  Search, Filter, Plus, Edit, Trash2, X, AlertCircle, Loader2
} from "lucide-react";

export default function SectionManager() {
  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Filters
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  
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

  const location = useLocation();
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [secResult, classResult, teachResult] = await Promise.allSettled([
        axiosClient.get("/admin/sections"),
        axiosClient.get("/admin/classes"),
        axiosClient.get("/admin/teachers")
      ]);

      if (secResult.status === 'fulfilled') {
        const data = secResult.value.data;
        const sectionsData = Array.isArray(data) ? data : (data.data || []);
        setSections(sectionsData.sort((a, b) => a.name.localeCompare(b.name)));
      } else {
        console.error("Failed to load sections:", secResult.reason);
      }

      if (classResult.status === 'fulfilled') {
        const data = classResult.value.data;
        const classesData = Array.isArray(data) ? data : (data.data || []);
        setClasses(classesData.sort((a, b) => a.name.localeCompare(b.name)));
      }

      if (teachResult.status === 'fulfilled') {
        const data = teachResult.value.data;
        const teachersData = Array.isArray(data) ? data : (data.data || []);
        const transformedTeachers = teachersData.map(t => ({
          ...t,
          designation: t.staffProfile?.designation || ''
        }));
        setTeachers(transformedTeachers.sort((a, b) => a.name.localeCompare(b.name)));
      } else {
        console.error("Failed to load teachers:", teachResult.reason);
        setTeachers([]);
      }

    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    if (location.pathname.includes("/add")) {
      openAddModal();
    }
  }, [location.pathname]);

  const getTeacherAssignment = (teacherId) => {
    const section = sections.find(sec => {
      const staffId = sec.class_teacher?.id;
      const staffProfile = teachers.find(t => Number(t.id) === Number(teacherId))?.staffProfile;
      return staffId && staffProfile && Number(staffId) === Number(staffProfile.id);
    });
    return section;
  };

  const getUnassignedTeachers = () => {
    const assignedStaffIds = sections
      .map(sec => sec.class_teacher?.id)
      .filter(id => id)
      .map(id => Number(id));

    return teachers.filter(t => {
      const staffId = t.staffProfile?.id;
      return !assignedStaffIds.includes(Number(staffId));
    }).sort((a, b) => a.name.localeCompare(b.name));
  };

  const getAvailableTeachers = (editingId = currentId) => {
    const assignedStaffIds = sections
      .filter(sec => sec.id !== editingId)
      .map(sec => sec.class_teacher?.id)
      .filter(id => id)
      .map(id => Number(id));

    return teachers.filter(t => {
      const staffId = t.staffProfile?.id;
      return !assignedStaffIds.includes(Number(staffId));
    }).sort((a, b) => a.name.localeCompare(b.name));
  };

  const filteredSections = sections.filter(sec => {
    const matchesSearch = sec.name.toLowerCase().includes(search.toLowerCase());
    const matchesClass = !selectedClass || sec.school_class_id === Number(selectedClass);
    return matchesSearch && matchesClass;
  }).sort((a, b) => a.name.localeCompare(b.name));

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate class selection
    if (!formData.school_class_id) {
      alert("Please select a class");
      return;
    }
    
    // Validate section name
    if (!formData.name.trim()) {
      alert("Please enter a section name");
      return;
    }

    setSubmitting(true);
    try {
      const newTeacherId = formData.class_teacher_id ? Number(formData.class_teacher_id) : null;
      
      // CRITICAL: Check for duplicate teacher assignment
      if (newTeacherId) {
        const assignedSection = getTeacherAssignment(newTeacherId);
        if (assignedSection && assignedSection.id !== currentId) {
          const teacherName = assignedSection.class_teacher?.user?.name || "Teacher";
          alert(`⚠️ ${teacherName} is already teaching "${assignedSection.name}" section.\n\nEach teacher can only teach ONE section.\n\nPlease select a different teacher or unassign from "${assignedSection.name}" first.`);
          return;
        }
      }

      const payload = { 
        ...formData, 
        school_class_id: Number(formData.school_class_id),
        class_teacher_id: newTeacherId
      };

      if (isEditing) {
        await axiosClient.put(`/admin/sections/${currentId}`, payload);
        alert(`✓ Section updated successfully`);
      } else {
        await axiosClient.post("/admin/sections", payload);
        alert(`✓ Section created successfully`);
      }
      
      await fetchData();
      closeModal();
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Operation failed";
      alert(`❌ Error: ${errorMsg}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnassignTeacher = async (sectionId) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section?.class_teacher) return;
    
    const teacherName = section.class_teacher.user.name;
    if (!window.confirm(`Remove ${teacherName} from "${section.name}" section?`)) return;
    
    try {
      await axiosClient.put(`/admin/sections/${sectionId}`, {
        name: section.name,
        school_class_id: section.school_class_id,
        class_teacher_id: null
      });
      alert(`✓ ${teacherName} has been unassigned from "${section.name}"`);
      fetchData();
    } catch (error) {
      alert(`Failed to unassign ${teacherName}: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this section? This action cannot be undone.")) return;
    try {
      await axiosClient.delete(`/admin/sections/${id}`);
      fetchData();
    } catch {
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
      school_class_id: sec.school_class_id ? String(sec.school_class_id) : "",
      class_teacher_id: sec.class_teacher?.user?.id ? String(sec.class_teacher.user.id) : ""
    });
    setCurrentId(sec.id);
    setIsEditing(true);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setFormData({ name: "", school_class_id: "", class_teacher_id: "" });
    if (location.pathname.includes("/add")) {
      navigate("/admin/sections");
    }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto font-sans pb-12">
      <div className="flex justify-between items-start mb-8 gap-4 animate-pulse">
        <div>
          <div className="h-8 w-48 bg-slate-200 rounded-lg mb-2"></div>
          <div className="h-4 w-96 bg-slate-100 rounded-lg"></div>
        </div>
        <div className="h-10 w-32 bg-slate-200 rounded-lg"></div>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="flex items-center p-6 border-b border-slate-100 gap-4">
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
    <div className="max-w-7xl mx-auto font-sans pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Section Management</h1>
          <p className="text-slate-500 text-sm mt-1">Organize classes and assign teachers.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-95 text-sm font-medium"
        >
          <Plus size={16} /> Add Section
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by Section Name..." 
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <select 
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white appearance-none cursor-pointer"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            <option value="">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs tracking-wider border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Section Info</th>
                <th className="px-6 py-4">Class Level</th>
                <th className="px-6 py-4">Class Teacher</th>
                <th className="px-6 py-4 text-center">Unassign</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 w-20 bg-slate-200 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-4 w-24 bg-slate-200 rounded"></div></td>
                    <td className="px-6 py-4"><div className="h-4 w-28 bg-slate-200 rounded"></div></td>
                    <td className="px-6 py-4 text-center"><div className="h-8 w-24 bg-slate-200 rounded mx-auto"></div></td>
                    <td className="px-6 py-4 text-right"><div className="flex justify-end gap-2"><div className="w-8 h-8 bg-slate-200 rounded"></div><div className="w-8 h-8 bg-slate-200 rounded"></div></div></td>
                  </tr>
                ))
              ) : filteredSections.length > 0 ? (
                filteredSections.map((sec) => (
                  <tr key={sec.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {sec.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {sec.school_class?.name || <span className="text-red-500">Deleted</span>}
                    </td>
                    <td className="px-6 py-4">
                      {sec.class_teacher ? (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">
                            {sec.class_teacher.user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{sec.class_teacher.user.name}</p>
                            <p className="text-xs text-slate-500">{sec.class_teacher.designation}</p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-xs flex items-center gap-1">
                          <AlertCircle size={14} /> Unassigned
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {sec.class_teacher && (
                        <button
                          onClick={() => handleUnassignTeacher(sec.id)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-all active:scale-95"
                          title="Remove teacher from this section"
                        >
                          <X size={14} /> Unassign
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => openEditModal(sec)}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" 
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(sec.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Search size={32} className="text-slate-200" />
                      <p>No sections found matching your search.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
            
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-800">
                {isEditing ? "Edit Section" : "Create New Section"}
              </h3>
              <button onClick={closeModal} className="p-1 text-slate-400 hover:text-slate-600 transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Class Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Class Level <span className="text-red-500">*</span></label>
                <select 
                  required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-700"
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Section Name <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. A, Blue, Boys"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              {/* Teacher Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">Class Teacher</label>
                
                {/* Show current teacher if editing */}
                {isEditing && formData.class_teacher_id !== "" && (
                  (() => {
                    const current = teachers.find(t => Number(t.id) === Number(formData.class_teacher_id));
                    return current ? (
                      <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                            {current.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{current.name}</p>
                            <p className="text-xs text-slate-600">{current.designation}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, class_teacher_id: ""})}
                          className="px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Remove teacher"
                        >
                          Remove
                        </button>
                      </div>
                    ) : null;
                  })()
                )}

                <select 
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-700"
                  value={formData.class_teacher_id}
                  onChange={(e) => setFormData({...formData, class_teacher_id: e.target.value})}
                >
                  <option value="">-- Unassigned --</option>
                  
                  {(() => {
                    const availableList = isEditing ? getAvailableTeachers(currentId) : getUnassignedTeachers();
                    return availableList.length === 0 ? (
                      <><option disabled>All teachers are assigned</option></>
                    ) : (
                      <>
                        {availableList.map(t => (
                          <option key={t.id} value={String(t.id)}>
                            {t.name} {t.designation ? `(${t.designation})` : ""}
                          </option>
                        ))}
                      </>
                    );
                  })()}
                </select>
              </div>

              <div className="flex gap-3 pt-6">
                <button 
                  type="button" 
                  onClick={closeModal}
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2 disabled:opacity-70"
                >
                  {submitting ? <Loader2 className="animate-spin w-4 h-4" /> : (isEditing ? "Update" : "Create")}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
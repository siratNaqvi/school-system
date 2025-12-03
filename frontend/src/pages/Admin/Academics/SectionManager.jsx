import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export default function SectionManager() {
  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({ name: "", school_class_id: "", class_teacher_id: "" });

  const fetchData = async () => {
    try {
      const [s, c, t] = await Promise.all([
        axiosClient.get("/admin/sections"),
        axiosClient.get("/admin/classes"),
        axiosClient.get("/admin/teachers")
      ]);
      setSections(s.data);
      setClasses(c.data);
      setTeachers(t.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, class_teacher_id: formData.class_teacher_id || null };
      if (isEditing) await axiosClient.put(`/admin/sections/${currentId}`, payload);
      else await axiosClient.post("/admin/sections", payload);
      setShowModal(false);
      fetchData();
    } catch (e) { alert("Operation failed"); }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete section?")) {
      await axiosClient.delete(`/admin/sections/${id}`);
      fetchData();
    }
  };

  const openEdit = (sec) => {
    setFormData({
      name: sec.name,
      school_class_id: sec.school_class_id,
      class_teacher_id: sec.class_teacher_id || ""
    });
    setCurrentId(sec.id);
    setIsEditing(true);
    setShowModal(true);
  };

  if (loading) return <div className="p-8 text-center">Loading Sections...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Sections</h1>
            <p className="text-gray-500 text-sm">Assign teachers and create sections.</p>
        </div>
        <button onClick={() => { setIsEditing(false); setFormData({name:"", school_class_id:"", class_teacher_id:""}); setShowModal(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition">
          <Plus size={18}/> Add Section
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 border-b font-medium text-gray-700">
            <tr><th className="p-4">Class</th><th className="p-4">Section</th><th className="p-4">Teacher</th><th className="p-4 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {sections.map((sec) => (
              <tr key={sec.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">{sec.school_class?.name}</td>
                <td className="p-4"><span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold border border-blue-100">{sec.name}</span></td>
                <td className="p-4">{sec.class_teacher?.user?.name || <span className="text-gray-400 italic">Unassigned</span>}</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button onClick={() => openEdit(sec)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"><Pencil size={16}/></button>
                  <button onClick={() => handleDelete(sec.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">{isEditing ? "Edit Section" : "Add Section"}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                <select required className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.school_class_id} onChange={e => setFormData({...formData, school_class_id: e.target.value})}>
                  <option value="">Select Class</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Section Name</label>
                <input required type="text" className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. A, Red" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class Teacher</label>
                <select className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.class_teacher_id} onChange={e => setFormData({...formData, class_teacher_id: e.target.value})}>
                  <option value="">-- No Teacher Assigned --</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.user?.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">{isEditing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
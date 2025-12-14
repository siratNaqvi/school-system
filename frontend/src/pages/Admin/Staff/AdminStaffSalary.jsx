import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient.js";
import {
  Users, Search, Edit2, Save, X,
  Briefcase, Calendar, TrendingUp, BadgeCheck, Loader2, FileText, Clock
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminStaffSalary() {
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editSalary, setEditSalary] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/staff-salary");
      console.log("💰 Staff salaries fetched:", res.data);
      setStaff(res.data || []);
      setFilteredStaff(res.data || []);
    } catch (err) {
      console.error("❌ Failed to fetch staff salaries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // Search filter
  useEffect(() => {
    let filtered = staff;

    if (searchTerm) {
      filtered = filtered.filter(member =>
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.designation?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredStaff(filtered);
  }, [searchTerm, staff]);

  const handleEdit = (member) => {
    setEditingId(member.id);
    setEditSalary(member.salary);
    setMessage({ type: "", text: "" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditSalary("");
  };

  const handleSave = async (id) => {
    if (!editSalary || editSalary < 0) {
      setMessage({ type: "error", text: "Please enter a valid salary amount" });
      return;
    }

    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await axiosClient.put(`/admin/staff-salary/${id}`, {
        salary: parseFloat(editSalary)
      });

      console.log("✅ Salary updated:", res.data);

      // Update local state
      const updatedStaff = staff.map(member =>
        member.id === id ? { ...member, salary: parseFloat(editSalary) } : member
      );
      setStaff(updatedStaff);
      setFilteredStaff(updatedStaff);

      setMessage({ type: "success", text: "✅ Salary updated successfully!" });
      setEditingId(null);
      setEditSalary("");

      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("❌ Failed to update salary", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update salary"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    if (!window.confirm("Are you sure you want to generate salary records for the current month?")) return;

    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await axiosClient.post("/admin/staff-salary/generate");
      console.log("✅ Salary records generated:", res.data);
      setMessage({ type: "success", text: res.data.message });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("❌ Failed to generate salary records", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to generate salary records"
      });
    } finally {
      setSaving(false);
    }
  };

  const calculateStats = () => {
    const totalSalary = filteredStaff.reduce((sum, member) => sum + parseFloat(member.salary || 0), 0);
    const avgSalary = filteredStaff.length > 0 ? totalSalary / filteredStaff.length : 0;
    const maxSalary = filteredStaff.length > 0 ? Math.max(...filteredStaff.map(m => parseFloat(m.salary || 0))) : 0;

    return { totalSalary, avgSalary, maxSalary };
  };

  const stats = calculateStats();

  // Loading State
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto pb-12 animate-pulse font-sans">
        <div className="mb-8">
          <div className="h-8 w-48 bg-slate-200 rounded mb-2"></div>
          <div className="h-4 w-64 bg-slate-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">

      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-emerald-600 rounded-lg text-white shadow-sm">
            Rs
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Salary Management</h1>
        </div>
        <div className="flex justify-between items-end">
          <p className="text-slate-500 mt-1 ml-1">
            View and manage staff member salaries
          </p>
          <button
            onClick={handleGenerate}
            disabled={saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center gap-2 group"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
            Generate Salary Record
          </button>
        </div>
      </div>

      {/* Success Message */}
      {message.text && message.type === "success" && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-emerald-400/20 rounded-full blur-2xl"></div>
          <button onClick={() => setMessage({ type: "", text: "" })} className="absolute top-4 right-4 text-emerald-400 hover:text-emerald-700 transition">
            <X size={20} />
          </button>
          <div className="flex items-center gap-4 relative z-10">
            <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 shadow-sm">
              <BadgeCheck size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-emerald-900">Success!</h3>
              <p className="text-emerald-800 text-sm">{message.text}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {message.text && message.type === "error" && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3 shadow-sm">
          <div className="p-1.5 bg-red-100 rounded-full"><X size={16} /></div>
          <span className="font-medium text-sm">{message.text}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Users size={20} className="text-emerald-600" />
            </div>
            <span className="text-xs font-bold text-emerald-600 uppercase">Total Staff</span>
          </div>
          <p className="text-3xl font-bold text-emerald-700 mt-3">{filteredStaff.length}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <span className="text-blue-600 font-bold">Rs</span>
            </div>
            <span className="text-xs font-bold text-blue-600 uppercase">Total Payroll</span>
          </div>
          <p className="text-3xl font-bold text-blue-700 mt-3">
            Rs {stats.totalSalary.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <span className="text-purple-600 font-bold">Rs</span>
            </div>
            <span className="text-xs font-bold text-purple-600 uppercase">Avg Salary</span>
          </div>
          <p className="text-3xl font-bold text-purple-700 mt-3">
            Rs {stats.avgSalary.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <span className="text-orange-600 font-bold">Rs</span>
            </div>
            <span className="text-xs font-bold text-orange-600 uppercase">Highest</span>
          </div>
          <p className="text-3xl font-bold text-orange-700 mt-3">
            Rs {stats.maxSalary.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or designation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          />
        </div>

        {searchTerm && (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-slate-600">
              Showing {filteredStaff.length} of {staff.length} staff members
            </span>
            <button
              onClick={() => setSearchTerm("")}
              className="ml-2 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>

      {/* Staff Salary Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {filteredStaff.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Staff Member
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Designation
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Joining Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Salary
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-green-100 rounded-full flex items-center justify-center text-emerald-600 font-bold shadow-sm">
                          {member.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{member.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg">
                        <Briefcase size={14} className="text-indigo-600" />
                        <span className="text-sm font-medium text-indigo-700">{member.designation}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar size={14} className="text-slate-400" />
                        {member.joining_date ? new Date(member.joining_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }) : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {editingId === member.id ? (
                        <input
                          type="number"
                          value={editSalary}
                          onChange={(e) => setEditSalary(e.target.value)}
                          className="w-32 px-3 py-2 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium"
                          autoFocus
                        />
                      ) : (
                        <div className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <span className="text-emerald-600 font-bold">Rs</span>
                          <span className="text-sm font-bold text-emerald-700">
                            {parseFloat(member.salary).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {editingId === member.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleSave(member.id)}
                            disabled={saving}
                            className="px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2 text-sm font-medium disabled:opacity-50"
                          >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            Save
                          </button>
                          <button
                            onClick={handleCancel}
                            disabled={saving}
                            className="px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition flex items-center gap-2 text-sm font-medium"
                          >
                            <X size={14} />
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEdit(member)}
                          className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition flex items-center gap-2 text-sm font-medium"
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <span className="text-6xl mx-auto text-slate-300 mb-4">Rs</span>
            <p className="text-slate-500 text-lg font-medium">No staff members found</p>
            <p className="text-slate-400 text-sm mt-2">
              {searchTerm ? "Try adjusting your search" : "No staff members have been added yet"}
            </p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      {filteredStaff.length > 0 && (
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing {filteredStaff.length} staff member{filteredStaff.length !== 1 ? 's' : ''}
          {filteredStaff.length !== staff.length && ` (filtered from ${staff.length} total)`}
        </div>
      )}
    </div>
  );
}

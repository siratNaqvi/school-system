import { useState, useEffect, useCallback } from "react";
import axiosClient from "../../../api/axiosClient.js"; 
import { useNavigate } from "react-router-dom";
import { 
  Search, Eye, Edit, Trash2, Download
} from "lucide-react";
import { TableSkeleton } from "../../../components/Skeletons";

export default function StaffList() {
  const navigate = useNavigate();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/staff-attendance/list");
      setStaff(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch (_error) {
      console.error("Error fetching staff", _error);
      setStaff([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this staff member? This action cannot be undone.")) return;
    try {
        await axiosClient.delete(`/admin/staff/${id}`);
        fetchStaff();
    } catch {
        alert("Failed to delete staff member.");
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await axiosClient.get("/admin/staff-attendance/list");
      const allStaff = Array.isArray(res.data) ? res.data : res.data.data || [];

      if (allStaff.length === 0) {
        alert("No staff data to export.");
        return;
      }

      const headers = ["Full Name", "Email", "Designation", "Phone"];
      
      const rows = allStaff.map(member => [
        member.name || "",
        member.email || "",
        member.designation || "",
        member.phone || ""
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map(row => row.map(item => `"${item}"`).join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      
      link.setAttribute("href", url);
      link.setAttribute("download", "staff_export.csv");
      link.style.visibility = "hidden";
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting CSV", error);
      alert("Failed to export CSV.");
    }
  };

  const filteredStaff = staff.filter(member => 
    member.name?.toLowerCase().includes(search.toLowerCase()) ||
    member.email?.toLowerCase().includes(search.toLowerCase()) ||
    member.designation?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto font-sans">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Directory</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and view all staff members.</p>
        </div>
        
        <button 
            onClick={handleExportCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
        >
            <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex items-center gap-4">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text" 
                placeholder="Search by Name, Email or Designation..." 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
                <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs tracking-wider border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4">Staff Info</th>
                        <th className="px-6 py-4">Designation</th>
                        <th className="px-6 py-4">Contact</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredStaff.length > 0 ? (
                        filteredStaff.map((member) => (
                            <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">
                                            {member.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{member.name}</p>
                                            <p className="text-xs text-gray-500">{member.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                                        {member.designation}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-gray-900 font-mono text-sm">{member.phone || "N/A"}</p>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => navigate(`/admin/staff/view/${member.id}`)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View"><Eye size={18}/></button>
                                        <button onClick={() => navigate(`/admin/staff/edit/${member.id}`)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit"><Edit size={18}/></button>
                                        <button onClick={() => handleDelete(member.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="4" className="p-12 text-center text-gray-400">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <Search size={32} className="text-slate-200" />
                                    <p>No staff members found matching your criteria.</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
      )}
    </div>
  );
}

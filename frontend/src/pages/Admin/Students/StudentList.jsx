import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient.js"; 
import { useNavigate } from "react-router-dom";
import { 
  Search, Filter, ChevronLeft, ChevronRight, Eye, Edit, Trash2, Download 
} from "lucide-react";

export default function StudentList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Filters
  const [search, setSearch] = useState("");
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [filteredSections, setFilteredSections] = useState([]);

  useEffect(() => {
    axiosClient.get("/admin/classes").then((res) => setClasses(res.data));
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        search: search,
        class_id: selectedClass,
        section_id: selectedSection
      };
      const res = await axiosClient.get("/admin/students", { params });
      setStudents(res.data.data);
      setTotalPages(res.data.last_page);
    } catch (error) {
      console.error("Error fetching students", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [currentPage, selectedClass, selectedSection]);

  const handleClassFilter = (e) => {
    const classId = e.target.value;
    setSelectedClass(classId);
    const cls = classes.find(c => c.id == classId);
    setFilteredSections(cls ? cls.sections : []);
    setSelectedSection("");
    setCurrentPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student? This action cannot be undone.")) return;
    try {
        await axiosClient.delete(`/admin/students/${id}`);
        fetchStudents();
    } catch (error) {
        alert("Failed to delete student.");
    }
  };

  // --- EXPORT CSV FUNCTIONALITY ---
  const handleExportCSV = () => {
    if (students.length === 0) {
      alert("No students data to export.");
      return;
    }

    // 1. Define Headers
    const headers = ["Full Name", "Email", "Admission ID", "Class", "Section", "Parent Name", "Parent Phone"];
    
    // 2. Map Data to Rows
    const rows = students.map(student => [
      student.user?.name || "",
      student.user?.email || "",
      student.admission_number || "",
      student.section?.school_class?.name || "",
      student.section?.name || "",
      student.parent_name || "",
      student.parent_phone || ""
    ]);

    // 3. Convert to CSV Format
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(item => `"${item}"`).join(",")) // Wrap values in quotes
    ].join("\n");

    // 4. Create Blob and Trigger Download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", "students_export.csv");
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto font-sans">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and view all enrolled students.</p>
        </div>
        
        {/* Export Button - Green Style */}
        <button 
            onClick={handleExportCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
        >
            <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text" 
                placeholder="Search by Name or Admission ID..." 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchStudents()}
            />
        </div>
        <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white appearance-none cursor-pointer" value={selectedClass} onChange={handleClassFilter}>
                <option value="">All Classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
        </div>
        <div>
            <select className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white cursor-pointer disabled:bg-slate-50 disabled:text-slate-400" value={selectedSection} onChange={(e) => { setSelectedSection(e.target.value); setCurrentPage(1); }} disabled={!selectedClass}>
                <option value="">All Sections</option>
                {filteredSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
                <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs tracking-wider border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4">Student Info</th>
                        <th className="px-6 py-4">Admission ID</th>
                        <th className="px-6 py-4">Class / Section</th>
                        <th className="px-6 py-4">Guardian</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {loading ? (
                        [...Array(5)].map((_, i) => (
                            <tr key={i} className="animate-pulse">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 bg-slate-200 rounded-full"></div>
                                        <div className="space-y-2">
                                            <div className="h-3 w-32 bg-slate-200 rounded"></div>
                                            <div className="h-2 w-20 bg-slate-200 rounded"></div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4"><div className="h-3 w-20 bg-slate-200 rounded"></div></td>
                                <td className="px-6 py-4"><div className="h-6 w-24 bg-slate-200 rounded-full"></div></td>
                                <td className="px-6 py-4">
                                    <div className="space-y-2">
                                        <div className="h-3 w-28 bg-slate-200 rounded"></div>
                                        <div className="h-2 w-20 bg-slate-200 rounded"></div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
                                        <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
                                        <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : students.length > 0 ? (
                        students.map((student) => (
                            <tr key={student.id} className="hover:bg-slate-50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold">
                                            {student.user?.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{student.user?.name}</p>
                                            <p className="text-xs text-gray-500">{student.user?.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-mono text-slate-500">{student.admission_number}</td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                                        {student.section?.school_class?.name} - {student.section?.name}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-gray-900">{student.parent_name}</p>
                                    <p className="text-xs text-gray-500">{student.parent_phone}</p>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => navigate(`/admin/students/view/${student.id}`)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View"><Eye size={18}/></button>
                                        <button onClick={() => navigate(`/admin/students/edit/${student.id}`)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit"><Edit size={18}/></button>
                                        <button onClick={() => handleDelete(student.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" className="p-12 text-center text-gray-400">
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <Search size={32} className="text-slate-200" />
                                    <p>No students found matching your criteria.</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-500">Page {currentPage} of {totalPages}</p>
            <div className="flex gap-2">
                <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 border bg-white rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
                >
                    <ChevronLeft size={16} /> Previous
                </button>
                <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border bg-white rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
                >
                    Next <ChevronRight size={16} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}
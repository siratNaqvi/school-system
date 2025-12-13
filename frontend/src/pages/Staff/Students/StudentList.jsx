import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Users, Search, GraduationCap, Phone, Mail, 
  User, Hash, School, BookOpen, UserCircle 
} from "lucide-react";

export default function StaffStudentList() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedSection, setSelectedSection] = useState("all");

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/staff/students");
      setStudents(res.data || []);
      setFilteredStudents(res.data || []);
    } catch (err) {
      console.error("Failed to fetch students", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Get unique classes and sections for filters
  const classes = [...new Set(students.map(s => s.class))];
  const sections = [...new Set(students.map(s => s.section))];

  // Filter students based on search and filters
  useEffect(() => {
    let filtered = students;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(stu =>
        stu.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stu.admission_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stu.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Class filter
    if (selectedClass !== "all") {
      filtered = filtered.filter(stu => stu.class === selectedClass);
    }

    // Section filter
    if (selectedSection !== "all") {
      filtered = filtered.filter(stu => stu.section === selectedSection);
    }

    setFilteredStudents(filtered);
  }, [searchTerm, selectedClass, selectedSection, students]);

  // Loading State
  if (loading) return (
    <div className="max-w-7xl mx-auto pb-12 animate-pulse font-sans">
      <div className="mb-8">
        <div className="h-8 w-48 bg-slate-200 rounded mb-2"></div>
        <div className="h-4 w-64 bg-slate-200 rounded"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[...Array(3)].map((_, i) => (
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

  return (
    <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Students</h1>
        <p className="text-slate-500 mt-1">
          Students from your assigned sections
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Users size={20} className="text-blue-600"/>
            </div>
            <span className="text-xs font-bold text-blue-600 uppercase">Total Students</span>
          </div>
          <p className="text-3xl font-bold text-blue-700 mt-3">{students.length}</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <School size={20} className="text-green-600"/>
            </div>
            <span className="text-xs font-bold text-green-600 uppercase">Classes</span>
          </div>
          <p className="text-3xl font-bold text-green-700 mt-3">{classes.length}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <BookOpen size={20} className="text-purple-600"/>
            </div>
            <span className="text-xs font-bold text-purple-600 uppercase">Sections</span>
          </div>
          <p className="text-3xl font-bold text-purple-700 mt-3">{sections.length}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Search Bar */}
          <div className="md:col-span-6">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
              <Search size={14} className="inline mr-1" /> Search Students
            </label>
            <div className="relative">
              <Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, admission number, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Class Filter */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
              <School size={14} className="inline mr-1" /> Filter by Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
            >
              <option value="all">All Classes</option>
              {classes.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          {/* Section Filter */}
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
              <BookOpen size={14} className="inline mr-1" /> Filter by Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all cursor-pointer"
            >
              <option value="all">All Sections</option>
              {sections.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Info */}
        {(searchTerm || selectedClass !== "all" || selectedSection !== "all") && (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-slate-600">
              Showing {filteredStudents.length} of {students.length} students
            </span>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedClass("all");
                setSelectedSection("all");
              }}
              className="ml-2 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Students Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Admission No.
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Class - Section
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Parent Contact
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center text-blue-600 font-bold shadow-sm">
                          {stu.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{stu.name}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Mail size={12} />
                            {stu.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Hash size={14} className="text-slate-400" />
                        <span className="font-mono text-sm text-slate-600 font-medium">
                          {stu.admission_number}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg">
                        <GraduationCap size={14} className="text-indigo-600" />
                        <span className="text-sm font-medium text-indigo-700">
                          {stu.class} - {stu.section}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-700">
                          <UserCircle size={14} className="text-slate-400" />
                          <span className="font-medium">{stu.parent_name || 'N/A'}</span>
                        </div>
                        {stu.parent_phone && (
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Phone size={12} className="text-slate-400" />
                            <span className="font-mono">{stu.parent_phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Users size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 text-lg font-medium">No students found</p>
            <p className="text-slate-400 text-sm mt-2">
              {searchTerm || selectedClass !== "all" || selectedSection !== "all"
                ? "Try adjusting your search or filters"
                : "You don't have any students assigned yet"}
            </p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      {filteredStudents.length > 0 && (
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing {filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''}
          {filteredStudents.length !== students.length && ` (filtered from ${students.length} total)`}
        </div>
      )}
    </div>
  );
}
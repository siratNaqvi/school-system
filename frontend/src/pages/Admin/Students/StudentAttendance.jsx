import { useState, useEffect, useCallback, useMemo } from "react";
import axiosClient from "../../../api/axiosClient";
import {
  Search,
  Filter,
  Calendar,
  BarChart2,
  List,
  Grid,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  MoreVertical,
  RefreshCw
} from "lucide-react";
import { TableSkeleton } from "../../../components/Skeletons";

export default function StudentAttendance() {
  // --- STATE ---
  const [loading, setLoading] = useState(false); // Global loading (initial fetch)
  const [viewLoading, setViewLoading] = useState(false); // View-specific loading
  
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  
  // Filters
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [filteredSections, setFilteredSections] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Time State
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedDate, setSelectedDate] = useState(currentDate.toISOString().split("T")[0]);

  // Views: 'monthly' (Grid), 'daily' (List), 'records' (History Log/Export)
  const [view, setView] = useState("monthly"); 

  // Data
  const [attendanceRecords, setAttendanceRecords] = useState([]); // For Monthly Grid
  const [dailyRecords, setDailyRecords] = useState([]); // For Daily List
  const [dailySummary, setDailySummary] = useState(null);

  // --- API CALLS ---

  // 1. Load Classes on Mount
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await axiosClient.get("/admin/classes");
        setClasses(res.data);
      } catch (err) {
        console.error("Failed to load classes", err);
      }
    };
    fetchClasses();
  }, []);

  // 2. Fetch Students (Base List)
  const fetchStudents = useCallback(async () => {
    if (!selectedClass || !selectedSection) return;
    try {
      const res = await axiosClient.get("/admin/student-attendance/list", {
        params: { class_id: selectedClass, section_id: selectedSection },
      });
      setStudents(res.data);
    } catch (error) {
      console.error("Error fetching students", error);
    }
  }, [selectedClass, selectedSection]);

  // 3. Fetch Monthly Data (Grid)
  const fetchMonthlyData = useCallback(async () => {
    if (!selectedClass || !selectedSection) return;
    setViewLoading(true);
    
    // Calculate first and last day of selected month
    const startDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
    const endDate = new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0];

    try {
      const res = await axiosClient.get("/admin/student-attendance/records", {
        params: {
          class_id: selectedClass,
          section_id: selectedSection,
          start_date: startDate,
          end_date: endDate,
          per_page: 2000 // Ensure we fetch enough records for the whole class * 30 days
        },
      });
      setAttendanceRecords(res.data.data);
    } catch (error) {
      console.error("Error fetching monthly data", error);
    } finally {
      setViewLoading(false);
    }
  }, [selectedClass, selectedSection, selectedMonth, selectedYear]);

  // 4. Fetch Daily Data (Summary + Records for specific date)
  const fetchDailyData = useCallback(async () => {
    if (!selectedClass || !selectedSection) return;
    setViewLoading(true);
    try {
      // Fetch Summary Stats
      const summaryRes = await axiosClient.get("/admin/student-attendance/summary", {
        params: { date: selectedDate, class_id: selectedClass, section_id: selectedSection },
      });
      setDailySummary(summaryRes.data);

      // Fetch specific records for this day to map statuses
      const recordsRes = await axiosClient.get("/admin/student-attendance/records", {
        params: { date: selectedDate, class_id: selectedClass, section_id: selectedSection, per_page: 200 },
      });
      setDailyRecords(recordsRes.data.data);

    } catch (error) {
      console.error("Error fetching daily data", error);
    } finally {
      setViewLoading(false);
    }
  }, [selectedDate, selectedClass, selectedSection]);

  // 5. Handle CSV Export
  const handleExportCSV = async () => {
    if (!selectedClass || !selectedSection) {
      alert("Please select a Class and Section first.");
      return;
    }

    try {
      // Calculate start and end date for the selected month/year
      const startDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
      const endDate = new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0];

      const response = await axiosClient.get("/admin/student-attendance/export", {
        params: {
          class_id: selectedClass,
          section_id: selectedSection,
          start_date: startDate,
          end_date: endDate,
        },
        responseType: "blob", // Important for handling binary data
      });

      // Create a URL for the blob and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `attendance_report_${selectedYear}_${selectedMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error exporting CSV", error);
      alert("Failed to download report. Please try again.");
    }
  };

  // --- TRIGGER DATA FETCHING ---
  useEffect(() => {
    if (selectedClass && selectedSection) {
      fetchStudents();
      if (view === 'monthly') fetchMonthlyData();
      if (view === 'daily') fetchDailyData();
    }
  }, [selectedClass, selectedSection, view, selectedMonth, selectedYear, selectedDate, fetchStudents, fetchMonthlyData, fetchDailyData]);

  // --- HELPERS ---
  const handleClassChange = (e) => {
    const id = e.target.value;
    setSelectedClass(id);
    const cls = classes.find((c) => c.id == id);
    setFilteredSections(cls ? cls.sections : []);
    setSelectedSection("");
  };

  const getDaysInMonth = (month, year) => new Date(year, month, 0).getDate();

  // Map for Monthly Grid: Map[studentId][day] = status
  const attendanceMap = useMemo(() => {
    const map = {};
    attendanceRecords.forEach(record => {
      const day = parseInt(record.date.split('-')[2], 10);
      if (!map[record.student_id]) map[record.student_id] = {};
      map[record.student_id][day] = record.status;
    });
    return map;
  }, [attendanceRecords]);

  // Map for Daily List: Map[studentId] = status
  const dailyStatusMap = useMemo(() => {
    const map = {};
    dailyRecords.forEach(record => {
      map[record.student_id] = record.status;
    });
    return map;
  }, [dailyRecords]);

  // Filtered Students
  const displayedStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.admission_number.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  // Stats Calculation for Monthly View
  const monthlyStats = useMemo(() => {
    let present = 0, absent = 0, late = 0, leave = 0;
    attendanceRecords.forEach(r => {
      if (r.status === 'present') present++;
      if (r.status === 'absent') absent++;
      if (r.status === 'late') late++;
      if (r.status === 'leave') leave++;
    });
    const total = present + absent + late + leave;
    return { present, absent, late, leave, total };
  }, [attendanceRecords]);

  // --- RENDER HELPERS ---
  const renderStatusDot = (status) => {
    if (!status) return <div className="w-1.5 h-1.5 rounded-full bg-slate-100 mx-auto" />;
    
    const colors = {
      present: "bg-emerald-500",
      absent: "bg-rose-500",
      late: "bg-amber-500",
      leave: "bg-blue-500"
    };
    
    return (
      <div className="group relative flex justify-center">
        <div className={`w-2.5 h-2.5 rounded-full ${colors[status]} shadow-sm`} />
        {/* Tooltip */}
        <span className="absolute bottom-full mb-1 hidden group-hover:block px-2 py-1 bg-slate-800 text-white text-[10px] rounded capitalize z-20 whitespace-nowrap shadow-lg">
          {status}
        </span>
      </div>
    );
  };

  const renderStatusBadge = (status) => {
    if (!status) return <span className="text-slate-400 text-xs italic">Not Marked</span>;
    const styles = {
      present: "bg-emerald-50 text-emerald-700 border-emerald-200",
      absent: "bg-rose-50 text-rose-700 border-rose-200",
      late: "bg-amber-50 text-amber-700 border-amber-200",
      leave: "bg-blue-50 text-blue-700 border-blue-200",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]} capitalize shadow-sm`}>
        {status}
      </span>
    );
  };

  return (
    <div className="w-full font-sans text-slate-800">
      
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <div className="p-2 bg-white border border-slate-200 rounded-lg text-indigo-600 shadow-sm">
              <BarChart2 size={20} />
            </div>
            Attendance Monitoring
          </h1>
          <p className="text-slate-500 text-sm mt-1 ml-11">
            Track student attendance trends and daily logs.
          </p>
        </div>
        
        {/* View Toggle */}
        <div className="flex bg-white border border-slate-200 p-1 rounded-lg shadow-sm">
          {[
            { id: 'monthly', icon: Grid, label: 'Monthly' },
            { id: 'daily', icon: Calendar, label: 'Daily' },
            { id: 'records', icon: List, label: 'History' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setView(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                view === tab.id
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <tab.icon size={16} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* COMPACT FILTERS CARD */}
      <div className="bg-white px-4 py-3 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap lg:flex-nowrap gap-3 items-end">
          
          {/* Class & Section */}
          <div className="flex-1 min-w-[140px]">
            <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">Class</label>
            <select value={selectedClass} onChange={handleClassChange} className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm cursor-pointer hover:bg-slate-100 transition-colors">
              <option value="">Select Class</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">Section</label>
            <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} disabled={!selectedClass} className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm disabled:opacity-50 cursor-pointer hover:bg-slate-100 transition-colors">
              <option value="">Select Section</option>
              {filteredSections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          {/* Separator */}
          <div className="hidden lg:block w-px h-8 bg-slate-200 mx-2 self-center mb-1"></div>

          {/* Time Filters */}
          {view === 'monthly' || view === 'records' ? (
            <>
              <div className="w-[160px]">
                <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">Month</label>
                <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-indigo-500">
                  {Array.from({length: 12}, (_, i) => (
                    <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
              </div>
              <div className="w-[100px]">
                <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">Year</label>
                <input type="number" value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>
            </>
          ) : (
            <div className="w-[180px]">
               <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">Date</label>
               <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}

          {/* Search (Auto-expand) */}
          <div className="flex-grow relative min-w-[200px]">
             <label className="text-[11px] font-bold text-slate-500 uppercase mb-1 ml-1">Search Student</label>
             <div className="relative">
               <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
               <input 
                 type="text" 
                 placeholder="Search by Name or ID..." 
                 value={searchQuery}
                 onChange={e => setSearchQuery(e.target.value)}
                 className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
               />
             </div>
          </div>
      </div>

      {/* --- CONTENT AREA --- */}
      {!selectedClass || !selectedSection ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-dashed border-slate-300 shadow-sm">
          <div className="p-4 bg-indigo-50 rounded-full mb-4 text-indigo-500 ring-4 ring-indigo-50/50">
            <Filter size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Select Criteria</h3>
          <p className="text-slate-500 max-w-sm text-center mt-2 text-sm">Please select a <span className="font-semibold text-slate-700">Class</span> and <span className="font-semibold text-slate-700">Section</span> from the filters above to view attendance records.</p>
        </div>
      ) : viewLoading ? (
        <TableSkeleton rows={12} />
      ) : (
        <>
          {/* === MONTHLY GRID VIEW === */}
          {view === 'monthly' && (
            <div className="space-y-6">
              
              {/* Stats Bar */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Present</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{monthlyStats.present}</p>
                  </div>
                  <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600"><CheckCircle2 size={24}/></div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Absent</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{monthlyStats.absent}</p>
                  </div>
                  <div className="p-2.5 bg-rose-50 rounded-lg text-rose-600"><XCircle size={24}/></div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Late</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{monthlyStats.late}</p>
                  </div>
                  <div className="p-2.5 bg-amber-50 rounded-lg text-amber-600"><Clock size={24}/></div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Avg. Rate</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {monthlyStats.total > 0 ? Math.round((monthlyStats.present / monthlyStats.total) * 100) : 0}%
                    </p>
                  </div>
                  <div className="p-2.5 bg-blue-50 rounded-lg text-blue-600"><TrendingUp size={24}/></div>
                </div>
              </div>

              {/* Heatmap Grid */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                {/* Grid Header */}
                <div className="px-6 py-4 border-b border-slate-200 bg-white flex justify-between items-center sticky left-0">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                    <p className="text-xs text-slate-500 font-medium">Monthly Attendance Overview</p>
                  </div>
                  <div className="flex gap-4 text-xs font-medium text-slate-600 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                     <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Present</div>
                     <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"></div> Absent</div>
                     <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Late</div>
                     <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Leave</div>
                  </div>
                </div>
                
                {/* Scrollable Table */}
                <div className="overflow-x-auto relative">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr>
                        <th className="sticky left-0 z-20 bg-slate-50/95 backdrop-blur-sm px-4 py-3 border-b border-r border-slate-200 min-w-[220px] text-left font-bold text-slate-700 text-xs uppercase tracking-wider shadow-[4px_0_12px_-4px_rgba(0,0,0,0.05)]">
                          Student Name
                        </th>
                        {Array.from({ length: getDaysInMonth(selectedMonth, selectedYear) }, (_, i) => (
                          <th key={i} className="px-1 py-3 border-b border-slate-200 text-center min-w-[36px] text-[10px] text-slate-500 font-bold bg-slate-50/50">
                            {i + 1}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {displayedStudents.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 px-4 py-3 border-r border-slate-200 shadow-[4px_0_12px_-4px_rgba(0,0,0,0.05)]">
                            <p className="font-semibold text-slate-800 text-xs truncate w-44">{student.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5 group-hover:text-indigo-500 transition-colors">{student.admission_number}</p>
                          </td>
                          {Array.from({ length: getDaysInMonth(selectedMonth, selectedYear) }, (_, i) => {
                            const day = i + 1;
                            const status = attendanceMap[student.id]?.[day];
                            return (
                              <td key={day} className="px-1 py-2 text-center border-r border-slate-50/50">
                                {renderStatusDot(status)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                      {displayedStudents.length === 0 && (
                        <tr>
                          <td colSpan={32} className="py-16 text-center text-slate-400 text-sm">
                            <Search className="w-8 h-8 mx-auto mb-2 opacity-50"/>
                            No students found matching "{searchQuery}"
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* === DAILY VIEW (Read Only List) === */}
          {view === 'daily' && (
            <div className="space-y-6">
              {/* Daily Stats Summary */}
              {dailySummary && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-sm font-bold text-slate-700 uppercase flex items-center gap-2">
                      <Calendar size={16} className="text-indigo-500"/>
                      Daily Report: <span className="text-slate-900">{new Date(selectedDate).toDateString()}</span>
                    </h4>
                    <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600">
                      Total Students: {dailySummary.total_students}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                      <p className="text-xs text-emerald-600 font-bold uppercase mb-1">Present</p>
                      <p className="text-2xl font-bold text-emerald-700">{dailySummary.present}</p>
                    </div>
                    <div className="text-center p-4 bg-rose-50 rounded-xl border border-rose-100">
                      <p className="text-xs text-rose-600 font-bold uppercase mb-1">Absent</p>
                      <p className="text-2xl font-bold text-rose-700">{dailySummary.absent}</p>
                    </div>
                    <div className="text-center p-4 bg-amber-50 rounded-xl border border-amber-100">
                      <p className="text-xs text-amber-600 font-bold uppercase mb-1">Late</p>
                      <p className="text-2xl font-bold text-amber-700">{dailySummary.late}</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <p className="text-xs text-blue-600 font-bold uppercase mb-1">Leave</p>
                      <p className="text-2xl font-bold text-blue-700">{dailySummary.leave}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Student List */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left font-bold text-slate-600 uppercase text-xs w-1/3">Student Name</th>
                      <th className="px-6 py-3 text-left font-bold text-slate-600 uppercase text-xs w-1/3">Admission ID</th>
                      <th className="px-6 py-3 text-center font-bold text-slate-600 uppercase text-xs w-1/3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedStudents.map(student => {
                      // Status comes from dailyRecords fetched for selectedDate
                      const status = dailyStatusMap[student.id];

                      return (
                        <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3">
                            <div className="font-semibold text-slate-800">{student.name}</div>
                          </td>
                          <td className="px-6 py-3 font-mono text-xs text-slate-500">{student.admission_number}</td>
                          <td className="px-6 py-3 text-center">
                             {/* Uses daily map */}
                             {status ? renderStatusBadge(status) : <span className="text-slate-400 text-xs italic">Not Marked</span>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === HISTORY LOG === */}
          {view === 'records' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm py-16 px-4 text-center flex flex-col items-center justify-center">
               <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6 ring-8 ring-indigo-50/50">
                  <Download className="w-10 h-10 text-indigo-600"/>
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">Download Attendance Reports</h3>
               <p className="text-slate-500 max-w-md mx-auto mb-8 text-sm leading-relaxed">
                 You can download detailed attendance logs in CSV format for external reporting, archiving, or parent communication purposes.
               </p>
               {/* Updated Button with onClick Handler */}
               <button 
                 onClick={handleExportCSV}
                 className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xl shadow-indigo-600/20 transition-all flex items-center gap-3 hover:-translate-y-0.5"
               >
                 <Download size={20}/> Export CSV Report
               </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
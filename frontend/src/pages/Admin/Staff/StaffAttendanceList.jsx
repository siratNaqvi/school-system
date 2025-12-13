import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Calendar, CheckCircle, XCircle, Users, Filter, 
  RefreshCw, TrendingUp, ClipboardList, Briefcase, Mail
} from "lucide-react";

export default function StaffAttendanceList() {
  const [attendance, setAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedStatus, setSelectedStatus] = useState("all");

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/staff-attendance/records");
      console.log("🔥 RAW API DATA:", res.data);
      setAttendance(res.data || []);
    } catch (err) {
      console.error("❌ Failed to fetch attendance", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Filter attendance by date and status
  useEffect(() => {
    let filtered = attendance;

    console.log("📊 Total Records:", attendance.length);
    console.log("📅 Selected Date:", selectedDate);

    // Filter by selected date
    if (selectedDate) {
      filtered = filtered.filter(att => {
        const attDate = att.date ? att.date.split(" ")[0] : att.date;
        return attDate === selectedDate;
      });
    }

    console.log("✅ After Date Filter:", filtered.length);

    // Filter by status
    if (selectedStatus !== "all") {
      filtered = filtered.filter(att => att.status === selectedStatus);
      console.log("✅ After Status Filter:", filtered.length);
    }

    setFilteredAttendance(filtered);
  }, [selectedDate, selectedStatus, attendance]);

  const getStatusBadge = (status) => {
    return status === "present" 
      ? "bg-green-100 text-green-700 border-green-200"
      : "bg-red-100 text-red-700 border-red-200";
  };

  const getStatusIcon = (status) => {
    return status === "present" 
      ? <CheckCircle size={16} />
      : <XCircle size={16} />;
  };

  const countByStatus = (status) => {
    return filteredAttendance.filter(att => att.status === status).length;
  };

  const attendancePercentage = () => {
    if (filteredAttendance.length === 0) return 0;
    const presentCount = countByStatus("present");
    return Math.round((presentCount / filteredAttendance.length) * 100);
  };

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
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
            <ClipboardList size={20} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Attendance Records</h1>
        </div>
        <p className="text-slate-500 mt-1 ml-1">
          View and monitor staff attendance history
        </p>
      </div>

      {/* Debug Info */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs">
        <strong>Debug:</strong> Total API Records: {attendance.length} | Filtered: {filteredAttendance.length} | Selected Date: {selectedDate}
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Users size={16} className="text-slate-500" />
            <span className="text-xs font-bold text-slate-400 uppercase">Total</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{filteredAttendance.length}</p>
        </div>

        <div className="bg-green-50 border border-green-100 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={16} className="text-green-600" />
            <span className="text-xs font-bold text-green-600 uppercase">Present</span>
          </div>
          <p className="text-2xl font-bold text-green-700">{countByStatus("present")}</p>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <XCircle size={16} className="text-red-600" />
            <span className="text-xs font-bold text-red-600 uppercase">Absent</span>
          </div>
          <p className="text-2xl font-bold text-red-700">{countByStatus("absent")}</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-indigo-600" />
            <span className="text-xs font-bold text-indigo-600 uppercase">Rate</span>
          </div>
          <p className="text-2xl font-bold text-indigo-700">{attendancePercentage()}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Date Filter */}
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
              <Calendar size={14} className="inline mr-1" /> Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
              <Filter size={14} className="inline mr-1" /> Filter by Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
            </select>
          </div>

          {/* Refresh Button */}
          <div className="md:col-span-4 flex items-end">
            <button
              onClick={fetchAttendance}
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition flex items-center justify-center gap-2 shadow-sm"
            >
              <RefreshCw size={18} />
              Refresh
            </button>
          </div>
        </div>

        {/* Active Filters Info */}
        {(selectedDate !== new Date().toISOString().split("T")[0] || selectedStatus !== "all") && (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-slate-600">
              Showing {filteredAttendance.length} records
            </span>
            <button
              onClick={() => {
                setSelectedDate(new Date().toISOString().split("T")[0]);
                setSelectedStatus("all");
              }}
              className="ml-2 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Attendance Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {filteredAttendance.length > 0 ? (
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
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Recorded At
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAttendance.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-indigo-600 font-bold shadow-sm">
                          {att.staff_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {att.staff_name || "Unknown Staff"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg">
                        <Briefcase size={14} className="text-indigo-600" />
                        <span className="text-sm font-medium text-indigo-700">
                          {att.designation || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-medium text-sm ${getStatusBadge(att.status)}`}>
                        {getStatusIcon(att.status)}
                        <span className="capitalize">{att.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        <span className="text-sm text-slate-700 font-medium">
                          {new Date(att.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-500">
                        {att.recorded_at ? new Date(att.recorded_at).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 text-lg font-medium">No attendance records found</p>
            <p className="text-slate-400 text-sm mt-2">
              {selectedDate !== new Date().toISOString().split("T")[0] || selectedStatus !== "all"
                ? "Try adjusting your filters"
                : "No attendance has been recorded yet"}
            </p>
            <button
              onClick={() => setSelectedDate("")}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Show All Dates
            </button>
          </div>
        )}
      </div>

      {/* Footer Info */}
      {filteredAttendance.length > 0 && (
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing {filteredAttendance.length} attendance record{filteredAttendance.length !== 1 ? 's' : ''} 
          {selectedDate && ` for ${new Date(selectedDate).toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'long', 
            day: 'numeric', 
            year: 'numeric' 
          })}`}
        </div>
      )}
    </div>
  );
}
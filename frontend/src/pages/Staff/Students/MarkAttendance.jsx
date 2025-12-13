import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { Users, Calendar, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";

export default function MarkAttendance() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  // Fetch students assigned to this staff
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get("/staff/students");
        setStudents(res.data || []);

        // Initialize attendance default to "present"
        const initialAttendance = {};
        res.data.forEach((stu) => {
          initialAttendance[stu.id] = "present";
        });
        setAttendance(initialAttendance);
      } catch (err) {
        console.error("Failed to fetch students", err);
        setMessage({ type: "error", text: "Failed to load students." });
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // Change attendance for one student
  const handleChange = (studentId, status) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  // Mark all students as one status
  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((stu) => {
      updated[stu.id] = status;
    });
    setAttendance(updated);
  };

  // Submit attendance to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      // Prepare payload as backend expects
      const payload = {
        date: selectedDate,
        attendance: Object.entries(attendance).map(([student_id, status]) => ({
          student_id: parseInt(student_id),
          status,
        })),
      };

      const res = await axiosClient.post("/staff/students/attendance", payload);

      setMessage({ type: "success", text: res.data.message || "✅ Attendance recorded successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Failed to save attendance", err);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to record attendance.",
      });
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "present": return "bg-green-50 text-green-700 border-green-200";
      case "absent": return "bg-red-50 text-red-700 border-red-200";
      case "late": return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "leave": return "bg-blue-50 text-blue-700 border-blue-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "present": return <CheckCircle size={16} />;
      case "absent": return <XCircle size={16} />;
      case "late": return <Clock size={16} />;
      case "leave": return <AlertCircle size={16} />;
      default: return null;
    }
  };

  const countByStatus = (status) => {
    return Object.values(attendance).filter(s => s === status).length;
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto pb-12 animate-pulse font-sans">
      <div className="mb-8 h-8 w-48 bg-slate-200 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>)}
      </div>
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>)}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Take Attendance</h1>
        <p className="text-slate-500 mt-1">Mark attendance for your students</p>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-xl border flex items-center gap-2 ${
          message.type === "success" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"
        }`}>
          {message.type === "success" ? <CheckCircle size={20} /> : <XCircle size={20} />}
          {message.text}
        </div>
      )}

      {/* Date Selector & Stats */}
      <div className="mb-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
            <Calendar size={14} className="inline mr-1" /> Attendance Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
          />
        </div>

        <div className="lg:col-span-9 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <Users size={16} className="text-slate-500" />
              <span className="text-xs font-bold text-slate-400 uppercase">Total</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{students.length}</p>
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

          <div className="bg-yellow-50 border border-yellow-100 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={16} className="text-yellow-600" />
              <span className="text-xs font-bold text-yellow-600 uppercase">Late</span>
            </div>
            <p className="text-2xl font-bold text-yellow-700">{countByStatus("late")}</p>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="mb-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => handleMarkAll("present")} className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200 transition flex items-center gap-2">
          <CheckCircle size={16} /> Mark All Present
        </button>
        <button type="button" onClick={() => handleMarkAll("absent")} className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition flex items-center gap-2">
          <XCircle size={16} /> Mark All Absent
        </button>
      </div>

      {/* Students List */}
      {students.length > 0 ? (
        <form onSubmit={handleSubmit}>
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Admission No.</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Class - Section</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                            {stu.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{stu.name}</p>
                            <p className="text-xs text-slate-500">{stu.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-slate-600">{stu.admission_number}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-600">{stu.class} - {stu.section}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <select
                            value={attendance[stu.id]}
                            onChange={(e) => handleChange(stu.id, e.target.value)}
                            className={`px-4 py-2 border rounded-lg font-medium text-sm transition ${getStatusColor(attendance[stu.id])}`}
                          >
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="late">Late</option>
                            <option value="leave">Leave</option>
                          </select>
                          {getStatusIcon(attendance[stu.id])}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-slate-500">{students.length} student{students.length !== 1 ? 's' : ''} total</p>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  Save Attendance
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Users size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500 text-lg">No students found</p>
          <p className="text-slate-400 text-sm mt-2">You don't have any sections assigned yet</p>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { Users, CheckCircle, XCircle, Clock, AlertCircle, Calendar } from "lucide-react";

export default function AttendanceList() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/staff/students/attendance", {
        params: { date: selectedDate },
      });
      setAttendance(res.data || []);
    } catch (err) {
      console.error("Failed to fetch attendance", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate]);

  const getStatusColor = (status) => {
    switch (status) {
      case "present":
        return "bg-green-50 text-green-700 border-green-200";
      case "absent":
        return "bg-red-50 text-red-700 border-red-200";
      case "late":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "leave":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "present":
        return <CheckCircle size={16} />;
      case "absent":
        return <XCircle size={16} />;
      case "late":
        return <Clock size={16} />;
      case "leave":
        return <AlertCircle size={16} />;
      default:
        return null;
    }
  };

  if (loading) return <div className="text-center py-12">Loading attendance...</div>;

  return (
    <div className="max-w-6xl mx-auto pb-12 font-sans text-slate-800">
      {/* Header + Date Picker */}
      <div className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users size={24} /> {/* Existing icon */}
          <span>Attendance List</span>
        </h1>

        <div className="flex items-center gap-2">
          <Calendar size={20} />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Attendance Table */}
      {attendance.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider">
                    Admission No.
                  </th>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider">
                    Class - Section
                  </th>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                          {att.student.user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{att.student.user.name}</p>
                          <p className="text-xs text-slate-500">{att.student.user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-600">{att.student.admission_number}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-sm font-medium text-indigo-700">
                        {att.student.class} - {att.student.section.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border ${getStatusColor(att.status)}`}>
                        {getStatusIcon(att.status)}
                        <span className="capitalize">{att.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Users size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500 text-lg font-medium">No attendance records found for {selectedDate}</p>
        </div>
      )}
    </div>
  );
}

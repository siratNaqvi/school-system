import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Users, Calendar, CheckCircle, XCircle, Briefcase, 
  Save, Loader2, Phone, Mail, BadgeCheck, X
} from "lucide-react";

export default function MarkStaffAttendance() {
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  // Fetch all staff
  useEffect(() => {
    const fetchStaff = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get("/admin/staff-attendance/list");
        console.log("📚 Staff fetched:", res.data);
        setStaff(res.data || []);
        
        // Initialize all as present
        const initialAttendance = {};
        res.data.forEach((member) => {
          initialAttendance[member.id] = "present";
        });
        setAttendance(initialAttendance);
      } catch (err) {
        console.error("❌ Failed to fetch staff:", err);
        setMessage({ type: "error", text: "Failed to load staff members." });
      } finally {
        setLoading(false);
      }
    };
    fetchStaff();
  }, []);

  const handleChange = (staffId, status) => {
    setAttendance((prev) => ({ ...prev, [staffId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    staff.forEach((member) => {
      updated[member.id] = status;
    });
    setAttendance(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    
    console.log("🚀 Starting to save staff attendance...");
    
    try {
      let successCount = 0;
      let errorCount = 0;

      // Submit attendance one by one
      for (const [staff_id, status] of Object.entries(attendance)) {
        try {
          const payload = {
            staff_id: parseInt(staff_id),
            status: status,
            date: selectedDate
          };
          
          console.log(`📤 Sending for staff ${staff_id}:`, payload);
          
          await axiosClient.post("/admin/staff-attendance/mark", payload);
          successCount++;
        } catch (err) {
          console.error(`❌ Error for staff ${staff_id}:`, err);
          errorCount++;
        }
      }

      console.log(`📊 Summary: ${successCount} successful, ${errorCount} failed`);

      if (errorCount > 0) {
        setMessage({ 
          type: "error", 
          text: `⚠️ ${successCount} saved, ${errorCount} failed.` 
        });
      } else {
        setMessage({ 
          type: "success", 
          text: `✅ Attendance recorded successfully for ${successCount} staff members!` 
        });
      }
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    } catch (err) {
      console.error("❌ Fatal error:", err);
      setMessage({ 
        type: "error", 
        text: "Failed to record attendance." 
      });
    } finally {
      setSaving(false);
    }
  };

  const countByStatus = (status) => {
    return Object.values(attendance).filter(s => s === status).length;
  };

  // Loading State
  if (loading) return (
    <div className="max-w-7xl mx-auto pb-12 animate-pulse font-sans">
      <div className="mb-8 h-8 w-48 bg-slate-200 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>
        ))}
      </div>
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-slate-200 rounded-xl"></div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
            <Users size={20} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Attendance</h1>
        </div>
        <p className="text-slate-500 mt-1 ml-1">Mark attendance for all staff members</p>
      </div>

      {/* Success Message */}
      {message.text && message.type === "success" && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-emerald-400/20 rounded-full blur-2xl"></div>
          <button onClick={() => setMessage({ type: "", text: "" })} className="absolute top-4 right-4 text-emerald-400 hover:text-emerald-700 transition">
            <X size={20}/>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: Staff List - 8 cols */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Users size={16} className="text-slate-500" />
                <span className="text-xs font-bold text-slate-400 uppercase">Total</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{staff.length}</p>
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
          </div>

          {/* Staff Table */}
          {staff.length > 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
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
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {staff.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-indigo-600 font-bold shadow-sm">
                              {member.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{member.name}</p>
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                <Mail size={12} />
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg">
                            <Briefcase size={14} className="text-indigo-600" />
                            <span className="text-sm font-medium text-indigo-700">{member.designation}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <select
                            value={attendance[member.id]}
                            onChange={(e) => handleChange(member.id, e.target.value)}
                            className={`px-4 py-2 border rounded-lg font-medium text-sm transition ${
                              attendance[member.id] === "present" 
                                ? "bg-green-50 text-green-700 border-green-200" 
                                : "bg-red-50 text-red-700 border-red-200"
                            }`}
                          >
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                          </select>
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
              <p className="text-slate-500 text-lg">No staff members found</p>
            </div>
          )}
        </div>

        {/* RIGHT: Actions Panel - 4 cols */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Date & Actions Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
            <div className="bg-indigo-600 px-6 py-4 flex items-center gap-3">
              <Calendar className="text-white/80" size={20} />
              <h2 className="font-bold text-white text-lg">Attendance Control</h2>
            </div>
            
            <div className="p-6 space-y-5">
              
              {/* Date Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                  Attendance Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                />
              </div>

              {/* Quick Actions */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quick Actions</p>
                <button
                  type="button"
                  onClick={() => handleMarkAll("present")}
                  className="w-full px-4 py-2.5 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle size={16} /> Mark All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAll("absent")}
                  className="w-full px-4 py-2.5 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition flex items-center justify-center gap-2"
                >
                  <XCircle size={16} /> Mark All Absent
                </button>
              </div>

              {/* Submit Button */}
              <button 
                onClick={handleSubmit}
                disabled={saving || staff.length === 0}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none text-sm mt-4"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin"/>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5"/>
                    Save Attendance
                  </>
                )}
              </button>

              {/* Info */}
              <p className="text-xs text-slate-500 text-center pt-2">
                {staff.length} staff member{staff.length !== 1 ? 's' : ''} total
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
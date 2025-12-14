import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient";
import { Loader2, Printer, FileText, AlertCircle, FileDown } from "lucide-react";
import SchoolChallan from "../../Admin/FeeModule/SchoolChallan";

export default function DownloadChallan() {
  const [loading, setLoading] = useState(true);
  const [challans, setChallans] = useState([]);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(null);
  const [viewingChallan, setViewingChallan] = useState(null);

  useEffect(() => {
    fetchChallans();
  }, []);

  const fetchChallans = async () => {
    try {
      const res = await axiosClient.get("/student/fee/challans");
      setChallans(res.data.challans || []);
    } catch {
      setError("Failed to fetch challans.");
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  const handleDownload = async (id) => {
    setDownloading(id);
    try {
      const res = await axiosClient.get(`/student/fee/challan/${id}/download`);
      const c = res.data;

      // Map to SchoolChallan format
      const mapped = {
        id: c.challanNo,
        student: c.studentName || c.student?.user?.name,
        rollNo: c.admissionNumber || c.student?.admission_number,
        class: c.className || c.schoolClass?.name,
        dueDate: c.dueDate,
        amount: c.totalAmount,
        schoolName: 'School Management System',
        feeBreakdown: c.feeDetails ? Object.entries(c.feeDetails).map(([search, val]) => ({ name: search, amount: val })) : []
      };
      setViewingChallan(mapped);

    } catch (err) {
      console.error(err);
      alert("Could not load challan details.");
    } finally {
      setDownloading(null);
    }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
      <div className="h-8 w-48 bg-slate-200 rounded-lg mb-6"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-100 rounded-2xl"></div>)}
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm"><FileDown size={18} /></div>
          Download / Print Challan
        </h1>
        <p className="text-slate-500 mt-1 text-sm ml-1">View and print your monthly fee vouchers.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3">
          <div className="p-1.5 bg-red-100 rounded-full"><AlertCircle size={16} /></div>
          <span className="font-medium text-sm">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challans.map((c) => (
          <div key={c.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">

            <div className="flex justify-between items-start mb-5">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <FileText size={24} />
              </div>
              <span className={`px-2.5 py-1 text-[10px] rounded-lg font-bold uppercase tracking-wider ${c.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {c.status}
              </span>
            </div>

            <h3 className="font-bold text-slate-800 text-base mb-1">{c.month}</h3>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-6">ID: <span className="font-mono">{c.challanNo}</span></p>

            <div className="flex justify-between items-center pt-5 border-t border-slate-100">
              <span className="font-bold text-slate-700 text-lg">Rs. {c.amount.toLocaleString()}</span>

              <button
                onClick={() => handleDownload(c.id)}
                disabled={downloading === c.id}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-wide transition-all active:scale-95 disabled:opacity-50 shadow-sm"
              >
                {downloading === c.id ? <Loader2 className="animate-spin w-3.5 h-3.5" /> : <Printer className="w-3.5 h-3.5" />}
                Print
              </button>
            </div>
          </div>
        ))}

        {challans.length === 0 && (
          <div className="col-span-full py-16 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 font-medium">
            <p>No challans available for download.</p>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewingChallan && (
        <SchoolChallan
          data={viewingChallan}
          onClose={() => setViewingChallan(null)}
        />
      )}

    </div>
  );
}
import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient";
import { X, AlertCircle, CheckCircle, Clock, CreditCard } from "lucide-react";

export default function FeeStatus() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ fees: [], summary: {} });
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const res = await axiosClient.get("/student/fee/status");
      setData(res.data); 
    } catch (err) {
      console.error(err);
      setError("Failed to fetch fee status.");
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {[1,2,3].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl"></div>)}
        </div>
    </div>
  );

  if (error) {
    return (
        <div className="max-w-5xl mx-auto py-20 text-center animate-in fade-in duration-500">
             <div className="inline-flex p-4 bg-red-50 text-red-500 rounded-full mb-4"><AlertCircle size={40} /></div>
             <p className="text-slate-500 font-medium">{error}</p>
        </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm"><CreditCard size={18} /></div>
            Fee Status
        </h1>
        <p className="text-slate-500 mt-1 text-sm ml-1">Overview of your payment history.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard label="Total Payable" amount={data.summary?.totalAmount} color="blue" />
        <SummaryCard label="Paid Amount" amount={data.summary?.paidAmount} color="emerald" />
        <SummaryCard label="Pending Due" amount={data.summary?.pendingAmount} color="rose" />
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {data.fees.length === 0 ? (
           <div className="p-12 text-center text-slate-400 font-medium">No fee records found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.fees.map((fee) => (
                <div key={fee.id} className="flex flex-col md:flex-row justify-between items-center p-6 hover:bg-slate-50/50 transition-colors">
                <div className="mb-2 md:mb-0 text-center md:text-left">
                    <h3 className="font-bold text-slate-800 text-base tracking-tight">{fee.month}</h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">Due: <span className="font-mono">{fee.dueDate}</span></p>
                </div>
                
                <div className="flex items-center gap-6">
                    <span className="font-bold text-slate-700 text-lg">Rs. {fee.amount.toLocaleString()}</span>
                    
                    {fee.status === 'paid' && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold uppercase tracking-wide">
                        <CheckCircle size={14} /> Paid
                    </span>
                    )}
                    {fee.status === 'pending' && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg text-[10px] font-bold uppercase tracking-wide">
                        <Clock size={14} /> Pending
                    </span>
                    )}
                    {fee.status === 'overdue' && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold uppercase tracking-wide">
                        <X size={14} /> Overdue
                    </span>
                    )}
                </div>
                </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, amount, color }) {
    const colors = {
        blue: "bg-blue-50 border-blue-100 text-blue-600",
        emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
        rose: "bg-rose-50 border-rose-100 text-rose-600"
    };
    return (
        <div className={`p-6 rounded-2xl border ${colors[color]} shadow-sm flex flex-col items-start`}>
             <span className="text-xs font-bold uppercase tracking-wider opacity-80 mb-2">{label}</span>
             <span className="text-3xl font-bold tracking-tight">Rs. {(amount || 0).toLocaleString()}</span>
        </div>
    );
}
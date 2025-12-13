import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js"; 
import { ArrowLeft, Edit, User, Mail, Calendar, Phone, Hash, School, BadgeCheck, Wallet, Clock, CreditCard, Shield } from "lucide-react";

export default function ViewStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get(`/admin/students/${id}`)
      .then(res => setStudent(res.data))
      .catch(err => {
        console.error("Error fetching student:", err);
        alert("Could not load student data.");
        navigate("/admin/students/list");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);
  };

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-6xl mx-auto font-sans text-slate-800 pb-12 animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-6 w-24 bg-slate-200 rounded"></div>
        <div className="h-10 w-32 bg-slate-200 rounded-xl"></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden h-[400px]">
            <div className="h-32 bg-slate-200"></div>
          </div>
        </div>
        <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 h-[400px]"></div>
        </div>
      </div>
    </div>
  );

  if (!student) return <div className="p-10 text-center text-slate-500">Student record not found.</div>;

  const user = student.user || { name: 'Unknown', email: 'N/A' };
  const section = student.section || { name: 'Unassigned' };
  const schoolClass = section.school_class || { name: 'Unassigned' };
  const feeChallans = student.fee_challans || [];

  // Calculate Fee Totals
  const totalDue = feeChallans.reduce((acc, curr) => acc + parseFloat(curr.amount_payable), 0);
  const paidChallans = feeChallans.filter(c => c.status === 'paid');
  const totalPaid = paidChallans.reduce((acc, curr) => acc + parseFloat(curr.amount_payable), 0); // Assuming full payment for now
  const totalPending = totalDue - totalPaid;

  return (
    <div className="max-w-6xl mx-auto font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* --- Header --- */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-slate-500 hover:text-slate-800 transition font-medium">
            <ArrowLeft size={20} className="mr-2" /> Back to List
        </button>
        <button onClick={() => navigate(`/admin/students/edit/${id}`)} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 font-medium">
            <Edit size={18} /> Edit Student
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- LEFT COLUMN --- */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 1. Profile Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden relative">
            <div className="h-32 bg-gradient-to-r from-slate-800 to-slate-900"></div>
            <div className="px-8 pb-8">
                <div className="relative -mt-12 mb-4 flex justify-between items-end">
                    <div className="w-24 h-24 bg-white p-1.5 rounded-2xl shadow-lg">
                        <div className="w-full h-full bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 text-3xl font-bold uppercase">
                            {user.name?.charAt(0) || "U"}
                        </div>
                    </div>
                    <div className="mb-1">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${user.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                            <BadgeCheck size={14} className="mr-1.5" /> {user.is_active ? 'Active Student' : 'Inactive'}
                        </span>
                    </div>
                </div>
                
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
                    <p className="text-slate-500 flex items-center gap-2 mt-1">
                        <Mail size={16} /> {user.email}
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-100 pt-8">
                    <InfoItem icon={<Calendar size={18}/>} label="Date of Birth" value={student.dob ? formatDate(student.dob) : "N/A"} />
                    <InfoItem icon={<User size={18}/>} label="Gender" value={student.gender} capitalize />
                    <InfoItem icon={<Shield size={18}/>} label="Guardian Name" value={student.parent_name} />
                    <InfoItem icon={<Phone size={18}/>} label="Guardian Phone" value={student.parent_phone} />
                </div>
            </div>
          </div>

          {/* 2. Fee Status Section (Real Data) */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                    <Wallet size={24} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Fee Status</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Invoiced</span>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(totalDue)}</p>
                </div>
                <div className="p-4 rounded-2xl border border-green-100 bg-green-50">
                    <span className="text-xs font-bold text-green-600 uppercase tracking-wider">Paid</span>
                    <p className="text-2xl font-bold text-green-700 mt-1">{formatCurrency(totalPaid)}</p>
                </div>
                <div className="p-4 rounded-2xl border border-red-100 bg-red-50">
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wider">Pending</span>
                    <p className="text-2xl font-bold text-red-700 mt-1">{formatCurrency(totalPending)}</p>
                </div>
            </div>
            
            <div className="mt-6 overflow-x-auto">
                 <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50/50 border-b border-slate-100">
                        <tr>
                            <th className="px-4 py-3 font-semibold">Month</th>
                            <th className="px-4 py-3 font-semibold">Due Date</th>
                            <th className="px-4 py-3 font-semibold">Amount</th>
                            <th className="px-4 py-3 font-semibold text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {feeChallans.length > 0 ? feeChallans.map((challan) => (
                            <tr key={challan.id}>
                                <td className="px-4 py-3 font-medium text-slate-700">{challan.generated_month}</td>
                                <td className="px-4 py-3 text-slate-500">{formatDate(challan.due_date)}</td>
                                <td className="px-4 py-3 text-slate-600">{formatCurrency(challan.amount_payable)}</td>
                                <td className="px-4 py-3 text-right">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                        challan.status === 'paid' ? 'bg-green-100 text-green-700' : 
                                        challan.status === 'partial' ? 'bg-yellow-100 text-yellow-700' : 
                                        'bg-red-100 text-red-700'
                                    }`}>
                                        {challan.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="4" className="px-4 py-6 text-center text-slate-400">
                                    No fee records found for this student.
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
            </div>
          </div>
        </div>

        {/* --- RIGHT COLUMN: ACADEMIC --- */}
        <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sticky top-8">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><School size={20}/></div>
                    <h2 className="text-lg font-bold text-slate-800">Academic Info</h2>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Admission Number</label>
                        <div className="mt-2 flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <Hash size={18} className="text-indigo-500" />
                            <span className="font-mono font-bold text-slate-700 text-lg">{student.admission_number}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl text-center">
                             <span className="text-xs font-bold text-indigo-400 uppercase">Class</span>
                             <p className="text-xl font-bold text-indigo-900 mt-1">{schoolClass.name}</p>
                        </div>
                        <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl text-center">
                             <span className="text-xs font-bold text-indigo-400 uppercase">Section</span>
                             <p className="text-xl font-bold text-indigo-900 mt-1">{section.name}</p>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Joined Date</label>
                        <div className="mt-1 flex items-center gap-2 text-slate-600 font-medium">
                            <Clock size={16} className="text-slate-400" />
                            {formatDate(student.created_at)}
                        </div>
                    </div>
                </div>
                
                <div className="mt-8 pt-6 border-t border-slate-100">
                     <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2">
                        <CreditCard size={18} /> Generate Fee Challan
                     </button>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}

const InfoItem = ({ icon, label, value, capitalize }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 text-slate-400">{icon}</div>
    <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className={`text-base font-medium text-slate-800 mt-0.5 ${capitalize ? 'capitalize' : ''}`}>{value || 'N/A'}</p>
    </div>
  </div>
);
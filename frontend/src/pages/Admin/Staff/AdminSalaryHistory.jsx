import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient.js";
import {
    Search, CheckCircle, Clock, AlertCircle, Filter, ChevronLeft, Loader2, X, Edit2, Save
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminSalaryHistory() {
    const [records, setRecords] = useState([]);
    const [filteredRecords, setFilteredRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);
    const [editingRecord, setEditingRecord] = useState(null);
    const [editForm, setEditForm] = useState({ amount: "", status: "", payment_date: "" });
    const [message, setMessage] = useState({ type: "", text: "" });

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const res = await axiosClient.get("/admin/staff-salary/records");
            console.log("📜 Salary records fetched:", res.data);
            setRecords(res.data);
            setFilteredRecords(res.data);
        } catch (err) {
            console.error("❌ Failed to fetch salary records", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    // Filter Logic
    useEffect(() => {
        let result = records;

        if (searchTerm) {
            result = result.filter(r =>
                r.staff_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                r.designation.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== "all") {
            result = result.filter(r => r.status === statusFilter);
        }

        setFilteredRecords(result);
    }, [searchTerm, statusFilter, records]);

    const handleMarkPaid = async (id) => {
        if (!window.confirm("Mark this record as PAID? This cannot be undone.")) return;

        setUpdatingId(id);
        setMessage({ type: "", text: "" });

        try {
            const res = await axiosClient.post("/admin/staff-salary/update-status", {
                id,
                status: 'paid'
            });

            console.log("✅ Status updated:", res.data);

            const updatedRecords = records.map(r =>
                r.id === id ? { ...r, status: 'paid', payment_date: new Date().toISOString().split('T')[0] } : r
            );

            setRecords(updatedRecords);
            setMessage({ type: "success", text: "Salary marked as PAID successfully" });

        } catch (err) {
            console.error("❌ Failed to update status", err);
            setMessage({ type: "error", text: "Failed to update status" });
        } finally {
            setUpdatingId(null);
        }
    };

    const handleEditClick = (record) => {
        setEditingRecord(record);
        setEditForm({
            amount: record.amount,
            status: record.status,
            payment_date: record.payment_date || new Date().toISOString().split('T')[0]
        });
    };

    const handleUpdateRecord = async (e) => {
        e.preventDefault();
        if (!editingRecord) return;

        setUpdatingId(editingRecord.id);
        setMessage({ type: "", text: "" });

        try {
            const res = await axiosClient.put(`/admin/staff-salary/record/${editingRecord.id}`, {
                amount: parseFloat(editForm.amount),
                status: editForm.status,
                payment_date: editForm.status === 'paid' ? editForm.payment_date : null
            });

            console.log("✅ Record updated:", res.data);

            const updatedRecords = records.map(r =>
                r.id === editingRecord.id ? {
                    ...r,
                    amount: parseFloat(editForm.amount),
                    status: editForm.status,
                    payment_date: editForm.status === 'paid' ? editForm.payment_date : null
                } : r
            );

            setRecords(updatedRecords);
            setMessage({ type: "success", text: "Record updated successfully" });
            setEditingRecord(null);

        } catch (err) {
            console.error("❌ Failed to update record", err);
            setMessage({ type: "error", text: "Failed to update record" });
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'paid':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase"><CheckCircle size={12} /> Paid</span>;
            case 'pending':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold uppercase"><Clock size={12} /> Pending</span>;
            case 'cancelled':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase"><AlertCircle size={12} /> Cancelled</span>;
            default:
                return <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">{status}</span>;
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">

            {/* Header */}
            <div className="mb-8 flex items-end justify-between">
                <div>
                    <Link to="/admin/staff/salary" className="inline-flex items-center gap-1 text-slate-500 hover:text-blue-600 mb-2 transition">
                        <ChevronLeft size={16} /> Back to Salary List
                    </Link>
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-blue-600 rounded-lg text-white shadow-sm">
                            <Clock size={20} />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">Salary History</h1>
                    </div>
                    <p className="text-slate-500 mt-1 ml-1">
                        Track all salary payments and statuses
                    </p>
                </div>
            </div>

            {/* Message Banner */}
            {message.text && (
                <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 shadow-sm ${message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                    {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    <span className="font-medium">{message.text}</span>
                    <button onClick={() => setMessage({ type: "", text: "" })} className="ml-auto hover:opacity-70"><X size={16} /></button>
                </div>
            )}

            {/* Edit Modal */}
            {editingRecord && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center zs-50 animate-in fade-in">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-900">Edit Salary Record</h3>
                            <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-slate-600 transition">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateRecord} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Amount</label>
                                <input
                                    type="number"
                                    value={editForm.amount}
                                    onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>

                            {editForm.status === 'paid' && (
                                <div className="animate-in fade-in slide-in-from-top-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Payment Date</label>
                                    <input
                                        type="date"
                                        value={editForm.payment_date}
                                        onChange={(e) => setEditForm({ ...editForm, payment_date: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        required
                                    />
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingRecord(null)}
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={updatingId}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg shadow-blue-600/20 transition flex items-center gap-2"
                                >
                                    {updatingId ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editingRecord && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center zs-50 animate-in fade-in">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-900">Edit Salary Record</h3>
                            <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-slate-600 transition">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateRecord} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Amount</label>
                                <input
                                    type="number"
                                    value={editForm.amount}
                                    onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>

                            {editForm.status === 'paid' && (
                                <div className="animate-in fade-in slide-in-from-top-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Payment Date</label>
                                    <input
                                        type="date"
                                        value={editForm.payment_date}
                                        onChange={(e) => setEditForm({ ...editForm, payment_date: e.target.value })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        required
                                    />
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingRecord(null)}
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={updatingId}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg shadow-blue-600/20 transition flex items-center gap-2"
                                >
                                    {updatingId ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="relative w-full sm:w-96">
                    <Search size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search staff or designation..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter size={18} className="text-slate-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium text-slate-700 cursor-pointer"
                    >
                        <option value="all">All Statuses</option>
                        <option value="paid">Paid Only</option>
                        <option value="pending">Pending Only</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                {loading ? (
                    <div className="p-12 text-center text-slate-400">
                        <Loader2 size={32} className="animate-spin mx-auto mb-2" />
                        <p>Loading records...</p>
                    </div>
                ) : filteredRecords.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Staff Member</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Month</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Payment Date</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredRecords.map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-slate-900">{record.staff_name}</p>
                                            <p className="text-xs text-slate-500">{record.designation}</p>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-700">
                                            {record.salary_month}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-900">
                                            Rs {parseFloat(record.amount).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(record.status)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {record.payment_date || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleEditClick(record)}
                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                    title="Edit Record"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                {record.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleMarkPaid(record.id)}
                                                        disabled={updatingId === record.id}
                                                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition disabled:opacity-50 flex items-center gap-1 ml-auto"
                                                    >
                                                        {updatingId === record.id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                                                        Mark Paid
                                                    </button>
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
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                            <Search size={24} />
                        </div>
                        <p className="text-slate-500 font-medium">No salary records found</p>
                        <p className="text-slate-400 text-sm">Try adjusting filters or generate new records.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

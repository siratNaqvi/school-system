import React, { useState, useEffect } from 'react';
import {
    Search, CheckCircle, X, DollarSign, Calendar, User, FileText,
    AlertCircle, Loader, CreditCard, Wallet, History, Printer, MoreVertical,
    Users, ChevronLeft, ChevronRight, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from "../../../api/axiosClient";

// Debounce hook
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
};

const PaymentStatus = () => {
    const [loading, setLoading] = useState(true);
    const [challans, setChallans] = useState([]);
    const [classes, setClasses] = useState([]);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Pagination
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        from: 0,
        to: 0
    });

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearch = useDebounce(searchTerm, 500);

    // Fee Month Construction
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedMonth, setSelectedMonth] = useState('');

    const [selectedClassFilter, setSelectedClassFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    // Update Modal
    const [selectedChallan, setSelectedChallan] = useState(null);
    const [updateForm, setUpdateForm] = useState({
        status: 'paid',
        amount_paid: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'Cash',
        remarks: ''
    });
    const [updating, setUpdating] = useState(false);

    // History
    const [historyInfo, setHistoryInfo] = useState({ loading: false, data: [] });
    const [activeTab, setActiveTab] = useState('update'); // 'update' | 'history'

    // Constants
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i); // [2025, 2024, ...]

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        fetchChallans(1);
    }, [debouncedSearch, selectedYear, selectedMonth, selectedClassFilter, statusFilter]);

    const fetchClasses = async () => {
        try {
            const res = await axiosClient.get("/admin/classes");
            setClasses(res.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchChallans = async (page = 1) => {
        setLoading(true);
        try {
            // Construct fee_month string if both are selected
            let fee_month = '';
            if (selectedMonth && selectedYear) {
                fee_month = `${selectedMonth} ${selectedYear}`;
            }

            const params = {
                page,
                search: debouncedSearch,
                class_id: selectedClassFilter !== 'all' ? selectedClassFilter : '',
                status: statusFilter !== 'all' ? statusFilter : '',
                fee_month: fee_month
            };

            const res = await axiosClient.get("/admin/fees/challans", { params });
            setChallans(res.data.data || []);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                total: res.data.total,
                from: res.data.from,
                to: res.data.to
            });
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to load challans.' });
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.last_page) {
            fetchChallans(newPage);
        }
    };

    const openUpdateModal = (challan) => {
        setSelectedChallan(challan);
        const remaining = challan.total_amount - challan.paid_amount;
        setUpdateForm({
            status: remaining <= 0 ? 'paid' : 'paid',
            amount_paid: remaining > 0 ? remaining : '',
            payment_date: new Date().toISOString().split('T')[0],
            payment_method: 'Cash',
            remarks: ''
        });
        setActiveTab('update');
        fetchHistory(challan.id);
    };

    const fetchHistory = async (id) => {
        setHistoryInfo({ loading: true, data: [] });
        try {
            const res = await axiosClient.get(`/admin/fees/challan/${id}/payments`);
            setHistoryInfo({ loading: false, data: res.data });
        } catch (err) {
            console.error(err);
            setHistoryInfo({ loading: false, data: [] });
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUpdating(true);
        try {
            const payload = {
                challan_id: selectedChallan.id,
                ...updateForm
            };
            await axiosClient.post('/admin/fees/challan/update-status', payload);
            setMessage({ type: 'success', text: 'Status updated successfully!' });

            // Refresh list and history
            fetchHistory(selectedChallan.id);
            fetchChallans(pagination.current_page);

            // Note: We don't close modal, users might want to verify history
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed.' });
        } finally {
            setUpdating(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'paid': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'partial': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'overdue': return 'bg-rose-100 text-rose-700 border-rose-200';
            default: return 'bg-amber-100 text-amber-700 border-amber-200';
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PK', {
            style: 'currency',
            currency: 'PKR',
            minimumFractionDigits: 0
        }).format(amount || 0);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
            {/* Toast Notification */}
            <AnimatePresence>
                {message.text && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, x: '50%' }}
                        animate={{ opacity: 1, y: 0, x: '50%' }}
                        exit={{ opacity: 0, y: -20, x: '50%' }}
                        className={`fixed top-6 right-1/2 transform translate-x-1/2 z-[60] px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 backdrop-blur-md ${message.type === 'success' ? 'bg-emerald-600/90 text-white' :
                            message.type === 'error' ? 'bg-red-600/90 text-white' : 'bg-blue-600/90 text-white'
                            }`}
                    >
                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        <span className="font-medium text-sm">{message.text}</span>
                        <button onClick={() => setMessage({ type: '', text: '' })} className="ml-2 hover:bg-white/20 rounded-full p-1">
                            <X size={14} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
                            <CreditCard size={20} />
                        </div>
                        Update Payment Status
                    </h1>
                    <p className="text-slate-500 mt-1 text-sm ml-1">Search, filter, and manage payment records for student challans.</p>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col xl:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1 min-w-[280px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by Name, Roll No, or Challan ID..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-sm font-medium text-slate-700"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Dropdowns */}
                <div className="flex flex-wrap gap-3">
                    <select
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                        value={selectedYear}
                        onChange={e => setSelectedYear(e.target.value)}
                    >
                        <option value="">Year</option>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>

                    <select
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                        value={selectedMonth}
                        onChange={e => setSelectedMonth(e.target.value)}
                    >
                        <option value="">Month</option>
                        {months.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>

                    <div className="w-px h-8 bg-slate-200 hidden md:block"></div>

                    <select
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                        value={selectedClassFilter}
                        onChange={e => setSelectedClassFilter(e.target.value)}
                    >
                        <option value="all">All Classes</option>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>

                    <select
                        className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="all">Status</option>
                        <option value="paid">Paid</option>
                        <option value="partial">Partial</option>
                        <option value="unpaid">Unpaid</option>
                        <option value="overdue">Overdue</option>
                    </select>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                        <Loader2 className="animate-spin mb-2" size={32} />
                        <p>Loading records...</p>
                    </div>
                ) : challans.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center text-slate-400">
                        <div className="p-4 bg-slate-50 rounded-full mb-3">
                            <FileText size={32} className="text-slate-300" />
                        </div>
                        <p className="font-medium">No records found matching filters.</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <th className="px-6 py-4">Challan Info</th>
                                        <th className="px-6 py-4">Student</th>
                                        <th className="px-6 py-4 text-center">Month</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Payment</th>
                                        <th className="px-6 py-4 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm">
                                    {challans.map((challan, index) => (
                                        <motion.tr
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            key={challan.id}
                                            className="hover:bg-slate-50/80 transition-colors group"
                                        >
                                            <td className="px-6 py-4">
                                                <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">{challan.challan_no}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-800">{challan.student?.user?.name || 'Unknown'}</span>
                                                    <div className="text-xs text-slate-500 mt-0.5 font-medium flex gap-2">
                                                        <span>Ref: {challan.student?.admission_number}</span>
                                                        <span className="text-slate-300">|</span>
                                                        <span>{challan.school_class?.name}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="text-slate-700 font-medium">{challan.fee_month}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wide ${getStatusColor(challan.status)}`}>
                                                    {challan.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-slate-600">Total: <span className="font-bold text-slate-900">{formatCurrency(challan.total_amount)}</span></div>
                                                {challan.paid_amount > 0 && (
                                                    <div className="text-xs text-emerald-600 font-medium mt-0.5">Paid: {formatCurrency(challan.paid_amount)}</div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => openUpdateModal(challan)}
                                                    className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors uppercase tracking-wide border border-indigo-100"
                                                >
                                                    <Wallet size={14} /> Update
                                                </button>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white text-sm">
                            <div className="text-slate-500">
                                Showing <span className="font-bold text-slate-800">{pagination.from}</span> - <span className="font-bold text-slate-800">{pagination.to}</span> of <span className="font-bold text-slate-800">{pagination.total}</span>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handlePageChange(pagination.current_page - 1)}
                                    disabled={pagination.current_page === 1}
                                    className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-slate-500 hover:text-indigo-600"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button
                                    onClick={() => handlePageChange(pagination.current_page + 1)}
                                    disabled={pagination.current_page === pagination.last_page}
                                    className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-slate-500 hover:text-indigo-600"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Update / History Modal */}
            <AnimatePresence>
                {selectedChallan && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]"
                        >
                            {/* Modal Header */}
                            <div className="border-b border-slate-100 bg-slate-50/50">
                                <div className="px-6 py-4 flex justify-between items-center">
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                                            Manage Payment
                                        </h3>
                                        <p className="text-xs text-slate-500 font-mono mt-0.5">{selectedChallan.challan_no}</p>
                                    </div>
                                    <button onClick={() => setSelectedChallan(null)} className="text-slate-400 hover:text-slate-600 transition bg-white p-1 rounded-full shadow-sm border border-slate-200"><X size={18} /></button>
                                </div>

                                {/* Tabs */}
                                <div className="flex px-6 gap-6 text-sm font-bold text-slate-500 border-b border-slate-100">
                                    <button
                                        onClick={() => setActiveTab('update')}
                                        className={`pb-3 relative transition-colors ${activeTab === 'update' ? 'text-indigo-600' : 'hover:text-slate-700'}`}
                                    >
                                        Update Status
                                        {activeTab === 'update' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />}
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('history')}
                                        className={`pb-3 relative transition-colors ${activeTab === 'history' ? 'text-indigo-600' : 'hover:text-slate-700'}`}
                                    >
                                        Transaction History
                                        {activeTab === 'history' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />}
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="overflow-y-auto flex-1 p-6 custom-scrollbar">
                                {activeTab === 'update' ? (
                                    <form onSubmit={handleUpdate} className="space-y-5">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">New Status</label>
                                            <div className="relative">
                                                <select
                                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700 cursor-pointer appearance-none"
                                                    value={updateForm.status}
                                                    onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}
                                                >
                                                    <option value="paid">Paid (Full)</option>
                                                    <option value="partial">Partial Payment</option>
                                                    <option value="unpaid">Unpaid</option>
                                                </select>
                                            </div>
                                        </div>

                                        {updateForm.status === 'partial' && (
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Payment Amount</label>
                                                <div className="relative group">
                                                    <DollarSign className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-indigo-500 w-5 h-5" />
                                                    <input
                                                        type="number"
                                                        required
                                                        min="1"
                                                        max={selectedChallan.total_amount - selectedChallan.paid_amount}
                                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                                                        value={updateForm.amount_paid}
                                                        onChange={e => setUpdateForm({ ...updateForm, amount_paid: e.target.value })}
                                                    />
                                                </div>
                                                <p className="text-xs font-medium text-slate-500 mt-1 ml-1">
                                                    Remaining Due: <span className="text-slate-800 font-bold">{(selectedChallan.total_amount - selectedChallan.paid_amount).toLocaleString()}</span>
                                                </p>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Payment Date</label>
                                                <input
                                                    type="date"
                                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                                                    value={updateForm.payment_date}
                                                    onChange={e => setUpdateForm({ ...updateForm, payment_date: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Payment Method</label>
                                                <select
                                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                                                    value={updateForm.payment_method}
                                                    onChange={e => setUpdateForm({ ...updateForm, payment_method: e.target.value })}
                                                >
                                                    <option value="Cash">Cash</option>
                                                    <option value="Cheque">Cheque</option>
                                                    <option value="Online">Online Transfer</option>
                                                    <option value="Bank Deposit">Bank Deposit</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Remarks / Notes</label>
                                            <textarea
                                                rows="3"
                                                placeholder="e.g. Transaction ID, Check No..."
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700 resize-none"
                                                value={updateForm.remarks}
                                                onChange={e => setUpdateForm({ ...updateForm, remarks: e.target.value })}
                                            />
                                        </div>

                                        <div className="pt-2 flex gap-3">
                                            <button
                                                type="submit"
                                                disabled={updating}
                                                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70 disabled:scale-100"
                                            >
                                                {updating ? <Loader className="animate-spin" size={18} /> : 'Save Transaction'}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="space-y-4">
                                        {historyInfo.loading ? (
                                            <div className="text-center py-10 text-slate-400">
                                                <Loader className="animate-spin mx-auto mb-2" />
                                                Loading history...
                                            </div>
                                        ) : historyInfo.data.length === 0 ? (
                                            <div className="text-center py-10 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
                                                <p>No payment history found.</p>
                                            </div>
                                        ) : (
                                            <div className="relative border-l-2 border-slate-100 ml-3 space-y-6 pb-2">
                                                {historyInfo.data.map((payment, idx) => (
                                                    <div key={payment.id || idx} className="pl-6 relative">
                                                        {/* Dot */}
                                                        <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-4 border-indigo-100 shadow-sm" >
                                                            <div className="w-2 h-2 rounded-full bg-indigo-600 m-auto mt-0.5"></div>
                                                        </div>

                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p className="font-bold text-slate-800 text-sm">{formatCurrency(payment.amount_paid)}</p>
                                                                <p className="text-xs text-slate-500 mt-0.5">{payment.payment_method}</p>
                                                                {payment.remarks && (
                                                                    <div className="mt-2 bg-slate-50 p-2 rounded-lg text-xs text-slate-600 border border-slate-100">
                                                                        {payment.remarks}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-xs font-bold text-slate-500">{new Date(payment.payment_date).toLocaleDateString()}</p>
                                                                <p className="text-[10px] text-slate-400 mt-0.5">ID: {payment.id}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PaymentStatus;

import React, { useState, useEffect } from 'react';
import {
  Plus, Search, Filter, Printer, MoreVertical,
  FileText, CheckCircle, Clock, AlertCircle, X,
  Calendar, Users, DollarSign, Download, Eye, Loader2,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from "../../../api/axiosClient";
import SchoolChallan from './SchoolChallan';

// Debounce hook for search
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const ChallanGenerator = () => {
  const [challans, setChallans] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [generating, setGenerating] = useState(false);

  // Pagination State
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
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClassFilter, setSelectedClassFilter] = useState('all');

  // Modal State
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [viewingChallan, setViewingChallan] = useState(null);

  // Form State
  const [generateForm, setGenerateForm] = useState({
    class_id: '',
    fee_month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    due_date: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Initial Load (Classes)
  useEffect(() => {
    fetchClasses();
  }, []);

  // Fetch Data on Filter Change
  useEffect(() => {
    fetchChallans(1);
  }, [debouncedSearch, statusFilter, selectedClassFilter]);

  const fetchClasses = async () => {
    try {
      const res = await axiosClient.get("/admin/classes");
      setClasses(res.data || []);
    } catch (err) {
      console.error("Failed to load classes", err);
    }
  };

  const fetchChallans = async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        search: debouncedSearch,
        status: statusFilter !== 'all' ? statusFilter : '',
        class_id: selectedClassFilter !== 'all' ? selectedClassFilter : ''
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

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(val || 0);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Bulk Generate Handler
  const handleGenerate = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!generateForm.class_id) errors.class_id = "Please select a class";
    if (!generateForm.due_date) errors.due_date = "Due date is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setGenerating(true);
      setMessage({ type: 'info', text: 'Generating challans... This may take a moment.' });
      const res = await axiosClient.post("/admin/fees/challan/generate", generateForm);
      setMessage({ type: 'success', text: res.data.message });
      setIsGenerateModalOpen(false);
      fetchChallans(1); // Refresh list

      // Reset form but keep month/date for convenience
      setGenerateForm(prev => ({ ...prev, class_id: '' }));
      setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Generation failed' });
    } finally {
      setGenerating(false);
    }
  };

  const handleAction = (challan, action) => {
    // Map API data to SchoolChallan props format
    const feeDetailsRaw = challan.fee_details || {};

    const feeBreakdown = Object.entries(feeDetailsRaw).map(([name, amount]) => ({
      name,
      amount: Number(amount)
    }));

    const mappedData = {
      id: challan.challan_no,
      student: challan.student?.user?.name,
      rollNo: challan.student?.admission_number,
      class: challan.school_class?.name,
      dueDate: formatDate(challan.due_date),
      amount: challan.total_amount,
      feeBreakdown: feeBreakdown,
      schoolName: 'School Management System'
    };

    setViewingChallan(mappedData);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'partial': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'overdue': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200';
    }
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
            className={`fixed top-6 right-1/2 transform translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 backdrop-blur-md ${message.type === 'success' ? 'bg-emerald-600/90 text-white' :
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
              <FileText size={20} />
            </div>
            Fee Challans
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">Generate, track and manage student fee challans.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              if (confirm("Are you sure you want to recalculate totals for ALL challans? This is a heavy operation.")) {
                try {
                  setGenerating(true);
                  setMessage({ type: 'info', text: 'Syncing totals...' });
                  const res = await axiosClient.post("/admin/fees/challan/sync-totals");
                  setMessage({ type: 'success', text: res.data.message });
                  fetchChallans(pagination.current_page);
                } catch (err) {
                  setMessage({ type: 'error', text: 'Sync failed' });
                } finally {
                  setGenerating(false);
                }
              }
            }}
            className="bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all active:scale-95 text-sm font-bold"
            disabled={generating}
          >
            <MoreVertical size={16} /> Sync Amounts
          </button>
          <button
            onClick={() => setIsGenerateModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all active:scale-95 text-sm font-medium"
          >
            <Plus size={16} /> Generate Bulk Challans
          </button>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by Name, Roll No, or Challan ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-sm font-medium text-slate-700"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <select
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="overdue">Overdue</option>
          </select>

          <select
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
            value={selectedClassFilter}
            onChange={e => setSelectedClassFilter(e.target.value)}
          >
            <option value="all">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center">
            <Loader2 className="animate-spin mb-2" size={32} />
            <p>Loading Challans...</p>
          </div>
        ) : challans.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center text-slate-400">
            <div className="p-4 bg-slate-50 rounded-full mb-3">
              <FileText size={32} className="text-slate-300" />
            </div>
            <p className="font-medium">No challans found matching your filters.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Challan Info</th>
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Class</th>
                    <th className="px-6 py-4">Month / Due</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-center">Actions</th>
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
                          <span className="text-xs text-slate-400 font-medium">Ref: {challan.student?.admission_number}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">{challan.school_class?.name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col text-sm">
                          <span className="text-slate-700 font-medium">{challan.fee_month}</span>
                          <span className="text-xs text-rose-500 font-medium flex items-center gap-1 mt-0.5">
                            <Clock size={10} /> Due: {formatDate(challan.due_date)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wide ${getStatusColor(challan.status)}`}>
                          {challan.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="font-bold text-slate-800">{formatCurrency(challan.total_amount)}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleAction(challan, 'view')}
                            className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleAction(challan, 'print')}
                            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                            title="Print Challan"
                          >
                            <Printer size={16} />
                          </button>
                        </div>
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

      {/* Challan View/Print Modal */}
      {viewingChallan && (
        <SchoolChallan
          data={viewingChallan}
          onClose={() => setViewingChallan(null)}
        />
      )}

      {/* Generate Modal */}
      <AnimatePresence>
        {isGenerateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg"><FileText size={18} /></div>
                  Generate Bulk Challans
                </h3>
                <button onClick={() => setIsGenerateModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition"><X size={20} /></button>
              </div>

              <form onSubmit={handleGenerate} className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Select Class</label>
                  <div className="relative group">
                    <Users className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <select
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700 cursor-pointer appearance-none"
                      value={generateForm.class_id}
                      onChange={e => setGenerateForm({ ...generateForm, class_id: e.target.value })}
                    >
                      <option value="">Choose a Class...</option>
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  {formErrors.class_id && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">{formErrors.class_id}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Fee Month</label>
                    <div className="relative group">
                      <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                      <input
                        type="text"
                        placeholder="e.g. October 2025"
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                        value={generateForm.fee_month}
                        onChange={e => setGenerateForm({ ...generateForm, fee_month: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Due Date</label>
                    <input
                      type="date"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                      value={generateForm.due_date}
                      onChange={e => setGenerateForm({ ...generateForm, due_date: e.target.value })}
                    />
                    {formErrors.due_date && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">{formErrors.due_date}</p>}
                  </div>
                </div>

                <div className="mt-8 pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsGenerateModalOpen(false)}
                    className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={generating}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {generating ? <Loader2 className="animate-spin w-5 h-5" /> : 'Generate'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default ChallanGenerator;
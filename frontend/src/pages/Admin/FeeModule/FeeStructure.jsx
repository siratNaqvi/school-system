import React, { useState, useEffect } from 'react';
import {
  Plus, Edit2, Trash2, Check, X, CreditCard,
  Monitor, Beaker, Trophy, BookOpen, Bus,
  Eye, ShieldCheck, AlertCircle, Activity,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from "../../../api/axiosClient";

const FeeStructure = () => {
  const [structures, setStructures] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingStructure, setViewingStructure] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    school_class_id: '',
    tuition: '',
    lab: '0',
    computer: '0',
    sports: '0',
    exam: '0',
    transport: '0'
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [fees, cls] = await Promise.all([
        axiosClient.get("/admin/fees/structure"),
        axiosClient.get("/admin/classes")
      ]);
      setStructures(fees.data || []);
      setClasses(cls.data || []);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to load data.' });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(val || 0);

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      school_class_id: item.school_class_id,
      tuition: item.tuition_fee,
      lab: item.lab_fee || 0,
      computer: item.computer_fee || 0,
      sports: item.sports_fee || 0,
      exam: item.exam_fee || 0,
      transport: item.transport_fee || 0
    });
    setErrors({});
    setIsModalOpen(true);
    setViewingStructure(null);
  };

  const handleView = (item) => {
    setViewingStructure(item);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      school_class_id: '', tuition: '',
      lab: 0, computer: 0, sports: 0, exam: 0, transport: 0
    });
    setErrors({});
    setIsModalOpen(true);
    setViewingStructure(null);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.school_class_id) newErrors.school_class_id = 'Class is required';
    if (!formData.tuition || formData.tuition < 0) newErrors.tuition = 'Valid tuition fee is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      const payload = {
        school_class_id: formData.school_class_id,
        tuition_fee: parseFloat(formData.tuition),
        lab_fee: parseFloat(formData.lab) || 0,
        computer_fee: parseFloat(formData.computer) || 0,
        sports_fee: parseFloat(formData.sports) || 0,
        exam_fee: parseFloat(formData.exam) || 0,
        transport_fee: parseFloat(formData.transport) || 0
      };

      if (editingId) {
        await axiosClient.put(`/admin/fees/structure/${editingId}`, payload);
      } else {
        await axiosClient.post("/admin/fees/structure", payload);
      }

      setMessage({ type: 'success', text: `Fee structure ${editingId ? 'updated' : 'saved'} successfully` });
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Operation failed. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await axiosClient.delete(`/admin/fees/structure/${deleteId}`);
      setMessage({ type: 'success', text: 'Deleted successfully' });
      setDeleteId(null);
      fetchData();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete record' });
    }
  };

  // Helper for rendering fee items
  const FeeItem = ({ icon: Icon, label, amount, color }) => (
    <div className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 px-2 rounded-lg transition-colors">
      <div className="flex items-center gap-3 text-xs text-slate-600">
        <div className={`p-1.5 rounded-md ${color} bg-opacity-10 text-opacity-90`}>
          <Icon size={14} className={color.replace('bg-', 'text-')} />
        </div>
        <span className="font-medium">{label}</span>
      </div>
      <span className="font-bold text-slate-800 text-xs">{formatCurrency(amount)}</span>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">

      {/* Notifications */}
      <AnimatePresence>
        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '50%' }}
            animate={{ opacity: 1, y: 0, x: '50%' }}
            exit={{ opacity: 0, y: -20, x: '50%' }}
            className={`fixed top-6 right-1/2 transform translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 backdrop-blur-md ${message.type === 'success' ? 'bg-emerald-600/90 text-white' : 'bg-red-600/90 text-white'
              }`}
          >
            {message.type === 'success' ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
            <span className="font-medium">{message.text}</span>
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
            Fee Structure
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">
            Manage and configure monthly fee structures for all classes.
          </p>
        </div>
        <button
          onClick={resetForm}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium shadow-md shadow-indigo-200 flex items-center gap-2 transition-all active:scale-95 text-sm"
        >
          <Plus size={16} /> Add Structure
        </button>
      </div>

      {/* Grid Content */}
      <div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-slate-100 h-80 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {structures.map((item, index) => {
                const otherFees = (Number(item.lab_fee) || 0) +
                  (Number(item.computer_fee) || 0) +
                  (Number(item.sports_fee) || 0) +
                  (Number(item.exam_fee) || 0) +
                  (Number(item.transport_fee) || 0);

                const total = Number(item.tuition_fee) + otherFees;

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                    key={item.id}
                    className="bg-white rounded-2xl shadow-sm hover:shadow-lg border border-slate-200 overflow-hidden group transition-all duration-300 relative flex flex-col"
                  >
                    {/* Header */}
                    <div className="p-5 pb-3 border-b border-slate-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-bold tracking-widest text-indigo-500 uppercase mb-1 block">Class</span>
                          <h3 className="text-lg font-bold text-slate-900">{item.school_class?.name || 'Unknown Class'}</h3>
                        </div>

                        <div className="flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => setDeleteId(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Summary Body */}
                    <div className="px-5 py-4 space-y-3 flex-1">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500 font-medium">Tuition Fee</span>
                        <span className="font-bold text-slate-700">{formatCurrency(item.tuition_fee)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500 font-medium">Other Charges</span>
                        <span className="font-bold text-slate-700">{formatCurrency(otherFees)}</span>
                      </div>
                      <div className="pt-3 mt-1 border-t border-dashed border-slate-200 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Monthly</span>
                        <span className="text-lg font-bold text-indigo-600">{formatCurrency(total)}</span>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="bg-slate-50 p-3">
                      <button
                        onClick={() => handleView(item)}
                        className="w-full bg-white border border-slate-200 text-slate-600 py-2 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm flex justify-center items-center gap-2"
                      >
                        <Eye size={14} /> View Details
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Add New Placeholder Card */}
            {structures.length === 0 && (
              <div
                onClick={resetForm}
                className="col-span-full border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-12 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all cursor-pointer h-64"
              >
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-indigo-100 transition-colors">
                  <Plus size={32} />
                </div>
                <h3 className="text-lg font-medium">Create First Fee Structure</h3>
                <p className="text-sm mt-1">Click here to configure fees for a class</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* View Details Modal */}
      <AnimatePresence>
        {viewingStructure && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-100"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-4 text-white text-center relative">
                <button
                  onClick={() => setViewingStructure(null)}
                  className="absolute top-3 right-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-1.5 transition-colors"
                >
                  <X size={16} />
                </button>
                <div className="flex flex-col items-center">
                  <span className="bg-white/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider mb-2 border border-white/10">
                    Monthly Fee
                  </span>
                  <h2 className="text-xl font-bold">{viewingStructure.school_class?.name}</h2>
                </div>
              </div>

              <div className="p-5">
                <div className="space-y-1 mb-6">
                  <FeeItem icon={BookOpen} label="Tuition Fee" amount={viewingStructure.tuition_fee} color="bg-indigo-500" />
                  {viewingStructure.lab_fee > 0 && <FeeItem icon={Beaker} label="Lab Charges" amount={viewingStructure.lab_fee} color="bg-purple-500" />}
                  {viewingStructure.computer_fee > 0 && <FeeItem icon={Monitor} label="Computer Fee" amount={viewingStructure.computer_fee} color="bg-blue-500" />}
                  {viewingStructure.sports_fee > 0 && <FeeItem icon={Trophy} label="Sports Fund" amount={viewingStructure.sports_fee} color="bg-orange-500" />}
                  {viewingStructure.transport_fee > 0 && <FeeItem icon={Bus} label="Transport" amount={viewingStructure.transport_fee} color="bg-yellow-500" />}
                  {viewingStructure.medical_fee > 0 && <FeeItem icon={Activity} label="Medical" amount={viewingStructure.medical_fee} color="bg-rose-500" />}
                  {viewingStructure.exam_fee > 0 && <FeeItem icon={CreditCard} label="Exam Fee" amount={viewingStructure.exam_fee} color="bg-emerald-500" />}
                </div>

                <div className="pt-4 border-t border-dashed border-slate-200">
                  <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                    <div>
                      <span className="block text-indigo-400 text-[10px] font-bold uppercase tracking-wider">Net Payable</span>
                      <span className="text-slate-900 font-bold text-sm">Total Monthly</span>
                    </div>
                    <span className="text-2xl font-bold text-indigo-700">
                      {formatCurrency((Number(viewingStructure.tuition_fee) +
                        Number(viewingStructure.lab_fee || 0) +
                        Number(viewingStructure.computer_fee || 0) +
                        Number(viewingStructure.sports_fee || 0) +
                        Number(viewingStructure.transport_fee || 0) +
                        Number(viewingStructure.medical_fee || 0) +
                        Number(viewingStructure.exam_fee || 0)))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 flex gap-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    setViewingStructure(null);
                    handleEdit(viewingStructure);
                  }}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-colors text-xs uppercase tracking-wide"
                >
                  Edit structure
                </button>
                <button
                  onClick={() => setViewingStructure(null)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition-colors text-xs uppercase tracking-wide"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100"
            >
              <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId ? 'Edit Configuration' : 'New Fee Structure'}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-full">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1.5 block">Target Class</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all font-medium text-slate-700"
                      value={formData.school_class_id}
                      onChange={e => setFormData({ ...formData, school_class_id: e.target.value })}
                      disabled={!!editingId}
                    >
                      <option value="">Select a Class...</option>
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {errors.school_class_id && <p className="text-red-500 text-xs mt-1 ml-1">{errors.school_class_id}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1.5 block">Tuition Fee <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <span className="absolute left-4 top-3.5 text-slate-400 text-sm font-medium">PKR</span>
                      <input
                        type="number" min="0"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all font-bold text-slate-900"
                        value={formData.tuition}
                        onChange={e => setFormData({ ...formData, tuition: e.target.value })}
                      />
                    </div>
                    {errors.tuition && <p className="text-red-500 text-xs mt-1 ml-1">{errors.tuition}</p>}
                  </div>

                  {/* Dynamic Inputs */}
                  {['Lab Charges', 'Computer Fee', 'Sports Fund', 'Transport Fee', 'Exam Fee'].map((label, i) => {
                    const keyMap = ['lab', 'computer', 'sports', 'transport', 'exam'];
                    const key = keyMap[i];
                    return (
                      <div key={key}>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1.5 block">{label}</label>
                        <input
                          type="number" min="0" placeholder="0"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all placeholder:text-slate-300 font-medium text-slate-900"
                          value={formData[key]}
                          onChange={e => setFormData({ ...formData, [key]: e.target.value })}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-4 mt-8 pt-6 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all transform active:scale-95 disabled:opacity-70"
                  >
                    {submitting ? 'Saving...' : (editingId ? 'Save Changes' : 'Create Structure')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                <Trash2 size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Structure?</h3>
              <p className="text-slate-500 mb-8 text-sm">
                This will permanently remove the fee settings for this class. Action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 text-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default FeeStructure;
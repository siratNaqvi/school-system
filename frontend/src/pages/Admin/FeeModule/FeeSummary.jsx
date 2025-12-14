import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Download,
  Filter,
  DollarSign,
  X,
  User,
  Loader2,
  PieChart,
  BarChart3,
  FileText,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosClient from "../../../api/axiosClient";

const FeeSummary = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const currentYear = new Date().getFullYear().toString();
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const [stats, setStats] = useState({
    totalExpected: 0,
    totalCollected: 0,
    totalPending: 0,
    collectionRate: 0,
    classList: []
  });

  // Drill Down State
  const [drillDownClass, setDrillDownClass] = useState(null);
  const [unpaidStudents, setUnpaidStudents] = useState([]);
  const [loadingUnpaid, setLoadingUnpaid] = useState(false);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = [currentYear, (parseInt(currentYear) - 1).toString()];

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axiosClient.get('/admin/fees/summary', {
        params: { month: selectedMonth, year: selectedYear }
      });

      const data = res.data;
      const totalExp = Number(data.total_expected) || 0;
      const totalCol = Number(data.total_collected) || 0;
      // Use backend rate or fallback
      const rate = data.recovery_rate !== undefined ? data.recovery_rate : (totalExp > 0 ? Math.round((totalCol / totalExp) * 100) : 0);

      // Transform breakdown to classList format
      const classList = (Array.isArray(data.breakdown) ? data.breakdown : []).map(item => ({
        id: item.school_class_id || item.id,
        name: item.class_name || 'Unknown Class',
        count: Number(item.student_count) || 0,
        total: Number(item.expected) || 0,
        collected: Number(item.collected) || 0,
        pending: (Number(item.expected) || 0) - (Number(item.collected) || 0)
      }));

      setStats({
        totalExpected: totalExp,
        totalCollected: totalCol,
        totalPending: Number(data.pending) || 0,
        collectionRate: rate,
        classList: classList
      });

    } catch (err) {
      console.error("Failed to fetch summary", err);
      setError('Failed to load fee summary');
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.post('/admin/fees/challan/sync-totals');
      // Optional: show toast or just refresh
      console.log(res.data);
      await fetchSummary(); // Re-fetch data
    } catch (err) {
      console.error("Sync failed", err);
      setError('Failed to sync data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [selectedMonth, selectedYear]);

  const handleClassClick = async (cls) => {
    if (!cls.id) {
      console.warn("Class ID missing for drill down");
      return;
    }
    setDrillDownClass(cls);
    setLoadingUnpaid(true);
    try {
      const res = await axiosClient.get('/admin/fees/challans', {
        params: {
          class_id: cls.id,
          fee_month: `${selectedMonth} ${selectedYear}`,
          status: 'unpaid,partial' // Fetch both unpaid and partial records
        }
      });
      setUnpaidStudents(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch unpaid details", err);
    } finally {
      setLoadingUnpaid(false);
    }
  };

  const handleExport = () => {
    if (!stats.classList || stats.classList.length === 0) {
      return;
    }

    const headers = ['Class Name', 'Student Count', 'Total Expected', 'Collected', 'Pending', 'Collection Rate (%)'];
    const rows = stats.classList.map(cls => {
      const rate = cls.total > 0 ? Math.round((cls.collected / cls.total) * 100) : 0;
      return [
        `"${cls.name}"`,
        cls.count,
        cls.total,
        cls.collected,
        cls.pending,
        rate
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `Fee_Summary_${selectedMonth}_${selectedYear}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm">
              <BarChart3 size={20} />
            </div>
            Fee Summary Report
          </h1>
          <p className="text-slate-500 text-sm mt-1 ml-1">Financial overview for <span className="font-semibold text-slate-700">{selectedMonth} {selectedYear}</span></p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-2.5 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-colors">
            <Filter size={16} className="text-slate-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 focus:outline-none text-slate-700 cursor-pointer"
            >
              {months.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white px-3 py-2.5 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-colors">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 focus:outline-none text-slate-700 cursor-pointer"
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          <button
            onClick={handleExport}
            disabled={stats.classList.length === 0 || loading}
            className={`p-2.5 rounded-xl border border-slate-200 shadow-sm transition-all active:scale-95 ${stats.classList.length === 0 || loading
              ? 'bg-slate-50 text-slate-300 cursor-not-allowed'
              : 'bg-white text-slate-600 hover:text-indigo-600 hover:bg-white'
              }`}
            title="Export Data"
          >
            <Download size={20} />
          </button>

          <button
            onClick={handleSync}
            disabled={loading}
            className="p-2.5 text-slate-600 hover:text-indigo-600 hover:bg-white bg-white rounded-xl border border-slate-200 shadow-sm transition-all active:scale-95"
            title="Refresh & Fix Data"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-200">
          <Loader2 className="animate-spin w-10 h-10 text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Calculating financial data...</p>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Expected */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition-transform">
                  <DollarSign size={24} />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full uppercase tracking-wide">
                  Expected
                </span>
              </div>
              <h3 className="text-3xl font-bold text-slate-900">{formatCurrency(stats.totalExpected)}</h3>
              <p className="text-sm text-slate-500 mt-1 font-medium">Based on generated challans</p>
            </div>

            {/* Total Collected */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
                  <CheckCircle size={24} />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full uppercase tracking-wide">
                  Received
                </span>
              </div>
              <h3 className="text-3xl font-bold text-slate-900">{formatCurrency(stats.totalCollected)}</h3>
              <p className="text-sm text-emerald-600 mt-1 font-bold">
                {stats.collectionRate}% Recovery Rate
              </p>
            </div>

            {/* Pending */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition-transform">
                  <AlertCircle size={24} />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-rose-100 text-rose-700 rounded-full uppercase tracking-wide">
                  Pending
                </span>
              </div>
              <h3 className="text-3xl font-bold text-slate-900">{formatCurrency(stats.totalPending)}</h3>
              <p className="text-sm text-rose-600 mt-1 font-bold">
                {stats.totalExpected > 0 ? (100 - stats.collectionRate).toFixed(0) : 0}% Unpaid
              </p>
            </div>

            {/* Status Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center">
              <div className="mb-2 flex justify-between text-sm font-bold text-slate-700">
                <span>Collection Progress</span>
                <span>{stats.collectionRate}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${isNaN(stats.collectionRate) ? 0 : stats.collectionRate}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="bg-indigo-600 h-full rounded-full"
                ></motion.div>
              </div>
              <div className="mt-4 flex gap-6 text-xs font-medium">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                  <span className="text-slate-600">Collected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                  <span className="text-slate-600">Pending</span>
                </div>
              </div>
            </div>
          </div>

          {/* Class-wise Breakdown Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <PieChart size={18} className="text-indigo-600" />
                Class-wise Collection Report
              </h2>
              <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">Click row to view unpaid students</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                    <th className="px-6 py-4">Class Name</th>
                    <th className="px-6 py-4 text-center">Students</th>
                    <th className="px-6 py-4 text-right">Total Expected</th>
                    <th className="px-6 py-4 text-right">Collected</th>
                    <th className="px-6 py-4 text-right">Pending</th>
                    <th className="px-6 py-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {(!stats.classList || stats.classList.length === 0) ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                          <FileText size={40} className="text-slate-300" />
                          <p>No fee records found for this period.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    stats.classList.map((cls, index) => {
                      const rate = cls.total > 0 ? Math.round((cls.collected / cls.total) * 100) : 0;
                      return (
                        <motion.tr
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          key={index}
                          onClick={() => handleClassClick(cls)}
                          className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                          title="Click to view unpaid students"
                        >
                          <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{cls.name}</td>
                          <td className="px-6 py-4 text-center text-slate-600 font-medium">{cls.count}</td>
                          <td className="px-6 py-4 text-right font-medium text-slate-900">
                            {formatCurrency(cls.total)}
                          </td>
                          <td className="px-6 py-4 text-right text-emerald-600 font-bold">
                            {formatCurrency(cls.collected)}
                          </td>
                          <td className="px-6 py-4 text-right text-rose-600 font-bold">
                            {formatCurrency(cls.pending)}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wide font-bold border ${rate >= 80 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                              rate >= 50 ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                'bg-rose-100 text-rose-700 border-rose-200'
                              }`}>
                              {rate}% Collected
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
                {stats.classList.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-50/80 font-bold text-slate-900 text-sm border-t border-slate-200">
                      <td className="px-6 py-4">Total</td>
                      <td className="px-6 py-4 text-center"></td>
                      <td className="px-6 py-4 text-right">{formatCurrency(stats.totalExpected)}</td>
                      <td className="px-6 py-4 text-right text-emerald-700">{formatCurrency(stats.totalCollected)}</td>
                      <td className="px-6 py-4 text-right text-rose-700">{formatCurrency(stats.totalPending)}</td>
                      <td className="px-6 py-4"></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </>
      )}

      {/* Unpaid Students Modal */}
      <AnimatePresence>
        {drillDownClass && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[80vh] border border-slate-200"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                    <User size={18} className="text-rose-500" />
                    Unpaid Students
                  </h3>
                  <p className="text-sm font-medium text-slate-500">{drillDownClass.name} <span className="text-slate-300 mx-1">|</span> {selectedMonth} {selectedYear}</p>
                </div>
                <button onClick={() => setDrillDownClass(null)} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {loadingUnpaid ? (
                  <div className="text-center py-10 text-slate-400 flex flex-col items-center">
                    <Loader2 className="animate-spin mb-2" />
                    <p>Loading details...</p>
                  </div>
                ) : unpaidStudents.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <CheckCircle size={40} className="text-emerald-200 mx-auto mb-3" />
                    <p className="font-medium">All caught up! No unpaid students found.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {unpaidStudents.map(c => (
                      <div key={c.id} className="flex justify-between items-center p-4 border border-slate-100 rounded-xl hover:bg-rose-50/30 hover:border-rose-100 transition-colors group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 group-hover:scale-105 transition-transform">
                            <span className="font-bold text-xs">{c.student?.user?.name?.charAt(0)}</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">{c.student?.user?.name || 'Unknown'}</h4>
                            <p className="text-xs font-medium text-slate-500">Roll: {c.student?.admission_number} <span className="text-slate-300">•</span> Challan: <span className="font-mono text-slate-600">{c.challan_no}</span></p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="block font-bold text-slate-900">{formatCurrency(c.total_amount - c.paid_amount)}</span>
                          <span className="text-xs font-bold text-rose-500 uppercase tracking-wide">Due</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-slate-50/50 p-3 border-t border-slate-100 text-center">
                <button onClick={() => setDrillDownClass(null)} className="text-sm font-bold text-slate-500 hover:text-slate-700">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default FeeSummary;
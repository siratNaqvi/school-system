import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { Wallet, Clock, TrendingUp, Calendar, DollarSign, BadgeCheck } from "lucide-react";

export default function StaffSalary() {
  const [salaryData, setSalaryData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSalary = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get("/staff/salary");
        setSalaryData(res.data);
      } catch (error) {
        console.error("Error fetching salary info:", error);
        alert("Failed to fetch salary information.");
      } finally {
        setLoading(false);
      }
    };

    fetchSalary();
  }, []);

  // Format currency with Rs
  const formatCurrency = (amount) =>
    `Rs ${new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount || 0)}`;

  const calculateYears = (joiningDate) => {
    if (!joiningDate) return 0;
    const diff = new Date() - new Date(joiningDate);
    return Math.floor(diff / (365 * 24 * 60 * 60 * 1000));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto pb-12 animate-pulse font-sans">
      <div className="mb-8 h-8 w-48 bg-slate-200 rounded"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 h-32 p-6"></div>
        <div className="bg-white rounded-2xl border border-slate-200 h-32 p-6"></div>
        <div className="bg-white rounded-2xl border border-slate-200 h-32 p-6"></div>
      </div>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 h-[400px] p-6"></div>
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 h-[400px] p-6"></div>
      </div>
    </div>
  );

  if (!salaryData) return (
    <div className="p-6 text-center text-slate-500">
      No salary information available.
    </div>
  );

  const monthlySalary = parseFloat(salaryData.salary || 0);
  const annualSalary = monthlySalary * 12;
  const yearsOfService = calculateYears(salaryData.joining_date);

  return (
    <div className="max-w-6xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Salary & Compensation</h1>
        <p className="text-slate-500 mt-1">
          Complete overview of your earnings and benefits, <span className="font-semibold text-blue-600">{salaryData.name}</span>
        </p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Wallet size={20} className="text-green-600"/>
            </div>
            <span className="text-xs font-bold text-green-600 uppercase">Monthly</span>
          </div>
          <p className="text-3xl font-bold text-green-700 mt-3">{formatCurrency(monthlySalary)}</p>
          <p className="text-xs text-green-600 mt-1">Base Salary</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <TrendingUp size={20} className="text-blue-600"/>
            </div>
            <span className="text-xs font-bold text-blue-600 uppercase">Annual</span>
          </div>
          <p className="text-3xl font-bold text-blue-700 mt-3">{formatCurrency(annualSalary)}</p>
          <p className="text-xs text-blue-600 mt-1">Total Yearly Compensation</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Clock size={20} className="text-purple-600"/>
            </div>
            <span className="text-xs font-bold text-purple-600 uppercase">Service</span>
          </div>
          <p className="text-3xl font-bold text-purple-700 mt-3">{yearsOfService}</p>
          <p className="text-xs text-purple-600 mt-1">Years with Organization</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Detailed Breakdown */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Profile & Position */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="p-2 bg-slate-50 text-slate-600 rounded-lg">
                <BadgeCheck size={20}/>
              </div>
              <h2 className="text-lg font-bold text-slate-800">Employment Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                  Full Name
                </label>
                <div className="mt-2 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-medium">
                  {salaryData.name}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                  Designation
                </label>
                <div className="mt-2 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-medium capitalize">
                  {salaryData.designation}
                </div>
              </div>

              {salaryData.joining_date && (
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
                    Joining Date
                  </label>
                  <div className="mt-2 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-medium flex items-center gap-2">
                    <Calendar size={16} className="text-slate-400"/>
                    {formatDate(salaryData.joining_date)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Salary Breakdown */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <DollarSign size={20}/>
              </div>
              <h2 className="text-lg font-bold text-slate-800">Compensation Breakdown</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-600">Monthly Base Salary</p>
                  <p className="text-xs text-slate-400 mt-0.5">Paid on last working day</p>
                </div>
                <p className="text-xl font-bold text-slate-900">{formatCurrency(monthlySalary)}</p>
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-100">
                <div>
                  <p className="text-sm font-medium text-green-700">Annual Compensation</p>
                  <p className="text-xs text-green-600 mt-0.5">12 months × base salary</p>
                </div>
                <p className="text-xl font-bold text-green-700">{formatCurrency(annualSalary)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Summary Card */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                <Wallet size={20}/>
              </div>
              <h2 className="text-lg font-bold text-slate-800">Quick Summary</h2>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl text-white">
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Current Monthly Salary</p>
                <p className="text-4xl font-bold mt-2">{formatCurrency(monthlySalary)}</p>
                <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between text-sm">
                  <span className="opacity-80">Annual Total</span>
                  <span className="font-bold">{formatCurrency(annualSalary)}</span>
                </div>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Clock size={16} className="text-blue-600"/>
                  <p className="text-xs font-bold text-blue-600 uppercase">Tenure</p>
                </div>
                <p className="text-2xl font-bold text-blue-700">{yearsOfService} {yearsOfService === 1 ? 'Year' : 'Years'}</p>
                <p className="text-xs text-blue-600 mt-1">of dedicated service</p>
              </div>

              <div className="p-4 bg-purple-50 border border-purple-100 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <BadgeCheck size={16} className="text-purple-600"/>
                  <p className="text-xs font-bold text-purple-600 uppercase">Position</p>
                </div>
                <p className="text-lg font-bold text-purple-700 capitalize">{salaryData.designation}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-500 text-center">
                For any salary-related queries, please contact HR department
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

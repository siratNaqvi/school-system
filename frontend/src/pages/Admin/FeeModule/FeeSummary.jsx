import React from 'react';
import {
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
  Calendar
} from 'lucide-react';

const FeeSummary = () => {
  // Mock Data
  const stats = [
    { label: 'Total Expected', value: 'PKR 4.2M', change: '+12%', icon: DollarSign, color: 'blue' },
    { label: 'Collected', value: 'PKR 3.1M', change: '+8%', icon: CheckCircle, color: 'emerald' },
    { label: 'Outstanding', value: 'PKR 1.1M', change: '-2%', icon: AlertCircle, color: 'amber' },
    { label: 'Defaulters', value: '45', change: '+5', icon: Users, color: 'rose' },
  ];

  const recentTransactions = [
    { id: 1, student: 'Ali Khan', class: '10th-A', amount: 5000, date: '2 mins ago', status: 'Paid' },
    { id: 2, student: 'Sara Ahmed', class: '9th-B', amount: 4500, date: '15 mins ago', status: 'Paid' },
    { id: 3, student: 'Bilal Hassan', class: '10th-A', amount: 2500, date: '1 hour ago', status: 'Partial' },
    { id: 4, student: 'Zainab Bibi', class: '11th-C', amount: 6000, date: '2 hours ago', status: 'Paid' },
    { id: 5, student: 'Usman Ghani', class: '8th-A', amount: 4000, date: '3 hours ago', status: 'Pending' },
  ];

  const classPerformance = [
    { name: 'Class 10th', collected: 85, total: '1.2M' },
    { name: 'Class 9th', collected: 72, total: '980K' },
    { name: 'Class 11th', collected: 60, total: '1.5M' },
    { name: 'Class 8th', collected: 90, total: '850K' },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans text-slate-800">
      
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fee Summary Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of financial collection for October 2023</p>
        </div>
        <div className="flex gap-3">
            <select className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none">
                <option>October 2023</option>
                <option>September 2023</option>
                <option>August 2023</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md text-sm font-medium">
                <TrendingUp className="w-4 h-4" />
                Download Report
            </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-lg bg-${stat.color}-50 text-${stat.color}-600`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={`flex items-center text-xs font-medium ${stat.change.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'} bg-gray-50 px-2 py-1 rounded-full`}>
                {stat.change.startsWith('+') ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                {stat.change}
              </span>
            </div>
            <h3 className="text-slate-500 text-sm font-medium">{stat.label}</h3>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-lg text-slate-900">Recent Transactions</h2>
            <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">{tx.student}</div>
                        <div className="text-xs text-slate-500">{tx.class}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">Rs. {tx.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${tx.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 
                              tx.status === 'Partial' ? 'bg-blue-100 text-blue-800' : 
                              'bg-amber-100 text-amber-800'}`}>
                            {tx.status}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500 text-xs">{tx.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Collection by Class */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-lg text-slate-900">Class Performance</h2>
            <button className="text-slate-400 hover:text-slate-600">
                <MoreVertical className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-6">
            {classPerformance.map((item, index) => (
                <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-700">{item.name}</span>
                        <span className="text-slate-500">Target: {item.total}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5">
                        <div 
                            className={`h-2.5 rounded-full ${item.collected > 80 ? 'bg-emerald-500' : item.collected > 60 ? 'bg-blue-500' : 'bg-amber-500'}`} 
                            style={{ width: `${item.collected}%` }}
                        ></div>
                    </div>
                    <div className="mt-1 text-right text-xs text-slate-500 font-medium">
                        {item.collected}% Collected
                    </div>
                </div>
            ))}
          </div>
          
          <div className="mt-8 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
                    <Calendar className="w-4 h-4" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-indigo-900">Upcoming Deadline</h4>
                    <p className="text-xs text-indigo-700 mt-1">Fee submission deadline for Class 9th is on <span className="font-semibold">15th Oct</span>.</p>
                </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FeeSummary;
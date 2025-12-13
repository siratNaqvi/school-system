import React, { useState } from 'react';
import { 
  Printer, 
  Download, 
  Search, 
  Filter, 
  CheckCircle, 
  AlertCircle, 
  FileText, 
  DollarSign, 
  Calendar 
} from 'lucide-react';

// Mock Data for demonstration
const MOCK_STUDENTS = [
  { id: 1, name: "Ali Khan", rollNo: "ST-2023-001", class: "10th", section: "A", tuitionFee: 5000 },
  { id: 2, name: "Sara Ahmed", rollNo: "ST-2023-002", class: "10th", section: "A", tuitionFee: 5000 },
  { id: 3, name: "Bilal Hassan", rollNo: "ST-2023-003", class: "10th", section: "A", tuitionFee: 5000 },
  { id: 4, name: "Zainab Bibi", rollNo: "ST-2023-004", class: "10th", section: "B", tuitionFee: 5000 },
  { id: 5, name: "Usman Ghani", rollNo: "ST-2023-005", class: "9th", section: "A", tuitionFee: 4500 },
  { id: 6, name: "Fatima Noor", rollNo: "ST-2023-006", class: "9th", section: "A", tuitionFee: 4500 },
];

const ChallanGenerator = () => {
  // State for filters
  const [selectedClass, setSelectedClass] = useState('10th');
  const [selectedSection, setSelectedSection] = useState('A');
  const [feeMonth, setFeeMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [dueDate, setDueDate] = useState('');
  
  // State for Fee Structure adjustments
  const [additionalFees, setAdditionalFees] = useState({
    lab: 0,
    transport: 0,
    exam: 0,
    lateFine: 0
  });

  // State for UI
  const [isGenerated, setIsGenerated] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [_showPreview, _setShowPreview] = useState(null); // ID of student to preview

  // Filter students based on selection
  const filteredStudents = MOCK_STUDENTS.filter(
    s => s.class === selectedClass && s.section === selectedSection
  );

  // Handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedStudentIds(filteredStudents.map(s => s.id));
    } else {
      setSelectedStudentIds([]);
    }
  };

  const handleStudentSelect = (id) => {
    setSelectedStudentIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    if (selectedStudentIds.length === 0) {
      alert("Please select at least one student.");
      return;
    }
    // In a real app, this would make an API call to create records in the DB
    setIsGenerated(true);
  };

  const calculateTotal = (baseFee) => {
    return baseFee + 
      Number(additionalFees.lab) + 
      Number(additionalFees.transport) + 
      Number(additionalFees.exam);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans text-slate-800">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600" />
            Fee Challan Generator
          </h1>
          <p className="text-slate-500 text-sm mt-1">Generate and print monthly fee challans for classes.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <Calendar className="w-4 h-4" />
            History
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
          >
            <Printer className="w-4 h-4" />
            Print Batch
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Panel: Controls */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* 1. Selection Criteria */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Filter className="w-5 h-5 text-indigo-500" />
              Criteria
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                <select 
                  value={selectedClass}
                  onChange={(e) => { setSelectedClass(e.target.value); setIsGenerated(false); }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="9th">9th Grade</option>
                  <option value="10th">10th Grade</option>
                  <option value="11th">11th Grade</option>
                  <option value="12th">12th Grade</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Section</label>
                <select 
                  value={selectedSection}
                  onChange={(e) => { setSelectedSection(e.target.value); setIsGenerated(false); }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fee Month</label>
                  <input 
                    type="month" 
                    value={feeMonth}
                    onChange={(e) => setFeeMonth(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                  <input 
                    type="date" 
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Additional Fees */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              Additions
            </h2>
            <div className="space-y-3">
              {Object.keys(additionalFees).map((key) => (
                <div key={key} className="flex items-center justify-between">
                  <label className="text-sm text-slate-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                  <div className="relative w-32">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">PKR</span>
                    <input 
                      type="number" 
                      value={additionalFees[key]}
                      onChange={(e) => setAdditionalFees({...additionalFees, [key]: Number(e.target.value)})}
                      className="w-full pl-10 pr-3 py-1.5 text-right text-sm border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={filteredStudents.length === 0}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-xl shadow-lg shadow-indigo-200 transition-all flex justify-center items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            Generate {selectedStudentIds.length > 0 ? selectedStudentIds.length : 'All'} Challans
          </button>
        </div>

        {/* Right Panel: Student List & Results */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Found</p>
                <p className="text-xl font-bold text-slate-800">{filteredStudents.length} Students</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Selected</p>
                <p className="text-xl font-bold text-slate-800">{selectedStudentIds.length}</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold">Status</p>
                <p className="text-sm font-bold text-slate-800">{isGenerated ? 'Generated' : 'Pending Action'}</p>
              </div>
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 w-4">
                      <input 
                        type="checkbox" 
                        onChange={handleSelectAll}
                        checked={selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                      />
                    </th>
                    <th className="px-6 py-4">Student Details</th>
                    <th className="px-6 py-4">Base Tuition</th>
                    <th className="px-6 py-4">Total Payable</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => {
                      const total = calculateTotal(student.tuitionFee);
                      const isSelected = selectedStudentIds.includes(student.id);
                      
                      return (
                        <tr key={student.id} className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-indigo-50/30' : ''}`}>
                          <td className="px-6 py-4">
                            <input 
                              type="checkbox" 
                              checked={isSelected}
                              onChange={() => handleStudentSelect(student.id)}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                            />
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-medium text-slate-900">{student.name}</div>
                            <div className="text-xs text-slate-500">{student.rollNo}</div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            Rs. {student.tuitionFee.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-900">
                            Rs. {total.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {isGenerated && isSelected ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Ready
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                Draft
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                             {isGenerated && isSelected && (
                               <button className="text-indigo-600 hover:text-indigo-900 font-medium text-xs">
                                 Download
                               </button>
                             )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                        No students found for this class and section.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChallanGenerator;
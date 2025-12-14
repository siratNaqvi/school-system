import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, School, AlertCircle } from 'lucide-react';

const SchoolChallan = ({ data, onClose }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Prevent scrolling on body when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (!data || !mounted) return null;

  const schoolName = data.schoolName || 'School Management System';
  const schoolMotto = data.schoolMotto || 'Excellence in Education';

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(amount);

  const getFeeBreakdown = () => {
    if (data.feeBreakdown && Array.isArray(data.feeBreakdown)) {
      return data.feeBreakdown;
    }

    const amount = Number(data.amount) || 0;
    const tuition = Math.round(amount * 0.85);
    const misc = amount - tuition;

    return [
      { name: 'Tuition Fee', amount: tuition },
      { name: 'Misc/Lab Charges', amount: misc }
    ];
  };

  const feeItems = getFeeBreakdown();
  const totalAmount = feeItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const content = (
    <div className="school-challan-wrapper fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-60 p-4 backdrop-blur-sm print:p-0 print:bg-white print:static print:block">

      {/* Print Styles */}
      <style>
        {`
          @media print {
            @page { 
              size: A4 landscape; 
              margin: 5mm; 
            }
            body { background: white; }
            
            /* Hide the main app root to prevent ghost pages */
            #root, #main, .main-content { 
              display: none !important; 
            }

            /* Ensure the portal wrapper is visible */
            .school-challan-wrapper {
              position: absolute !important;
              top: 0 !important;
              left: 0 !important;
              width: 100% !important;
              height: auto !important;
              background: white !important;
              display: block !important;
              overflow: visible !important;
              z-index: 999999 !important;
            }

            .print\\:hidden { display: none !important; }
            .no-print { display: none !important; }

            /* Text Colors */
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          }
        `}
      </style>

      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl flex flex-col max-h-[90vh] print:shadow-none print:max-h-none print:w-full print:max-w-none">
        {/* Modal Header */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50 rounded-t-xl print:hidden no-print">
          <h3 className="font-bold text-lg text-gray-800 flex items-center">
            <Printer className="w-5 h-5 mr-2 text-blue-600" />
            Fee Challan Preview
          </h3>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors"
            >
              <Printer className="w-4 h-4 mr-2" /> Print
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:bg-gray-200 p-2 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Data Validation Warning */}
        {(!data.student || !data.rollNo || !data.class || !data.amount) && (
          <div className="p-4 bg-yellow-50 border-b border-yellow-200 flex items-start gap-3 no-print">
            <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-yellow-800">
              <p className="font-medium">Incomplete Challan Data</p>
              <p>Some student information is missing. Please verify before printing.</p>
            </div>
          </div>
        )}

        {/* Printable Area - Horizontal Layout for A4 Landscape */}
        <div className="p-6 overflow-y-auto bg-gray-100 flex-1 print:bg-white print:p-0 print:overflow-visible">
          <div className="flex flex-col md:flex-row gap-4 print:flex-row print:gap-4 print:justify-between print:w-full">
            {/* Generating 3 copies: Bank, School, Student */}
            {['Bank Copy', 'School Copy', 'Student Copy'].map((copyType, idx) => (
              <div key={idx} className="flex-1 bg-white border border-gray-300 p-4 text-xs print:text-[10px] shadow-sm print:shadow-none print:border-gray-800 print:h-full">
                {/* Header */}
                <div className="text-center border-b border-gray-200 pb-2 mb-2">
                  <div className="flex justify-center mb-1 text-blue-900 print:text-black">
                    <School className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-lg text-blue-900 uppercase print:text-black">{schoolName}</div>
                  <div className="text-gray-500 italic text-[10px] print:text-gray-600">{schoolMotto}</div>
                  <div className="mt-2 font-bold bg-gray-100 py-1 rounded border border-gray-200 uppercase tracking-wide print:bg-transparent print:border-gray-400">{copyType}</div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase print:text-gray-600">Challan No</span>
                    <span className="font-mono font-bold">{data.id}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500 block text-[9px] uppercase print:text-gray-600">Due Date</span>
                    <span className="font-bold text-red-600 print:text-black">{data.dueDate}</span>
                  </div>
                </div>

                {/* Student Details */}
                <div className="space-y-1 mb-4 border rounded p-2 border-gray-100 bg-gray-50 print:bg-transparent print:border-gray-300">
                  <div className="flex justify-between">
                    <span className="text-gray-600 print:text-black">Student Name:</span>
                    <span className="font-bold">{data.student}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 print:text-black">Roll No:</span>
                    <span className="font-bold">{data.rollNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 print:text-black">Class:</span>
                    <span className="font-bold">{data.class}</span>
                  </div>
                </div>

                {/* Fee Table */}
                <table className="w-full mb-6 print:mb-2">
                  <thead>
                    <tr className="bg-gray-100 text-left border-b border-gray-200 print:bg-transparent print:border-gray-400">
                      <th className="py-1 px-1 font-semibold">Description</th>
                      <th className="py-1 px-1 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-50 print:border-gray-200">
                        <td className="py-1 px-1">{item.name}</td>
                        <td className="py-1 px-1 text-right">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                    <tr className="font-bold border-t-2 border-gray-300 print:border-black">
                      <td className="py-2 px-1">Total Payable</td>
                      <td className="py-2 px-1 text-right">{formatCurrency(totalAmount)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Footer Signatures */}
                <div className="mt-8 pt-8 border-t border-dashed border-gray-400 flex justify-between items-end">
                  <div className="text-center">
                    <div className="h-8 border-b border-gray-400 w-16 mb-1"></div>
                    <span className="text-[9px] text-gray-500 uppercase print:text-black">Cashier</span>
                  </div>
                  <div className="text-center">
                    <div className="h-8 border-b border-gray-400 w-16 mb-1"></div>
                    <span className="text-[9px] text-gray-500 uppercase print:text-black">Officer</span>
                  </div>
                </div>

                <p className="text-[8px] text-center text-gray-300 mt-2 print:text-gray-500">System Generated Document</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};

export default SchoolChallan;
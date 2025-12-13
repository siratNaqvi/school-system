import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Download, 
  Loader2, 
  Trash2, 
  Edit, 
  MoreHorizontal, 
  DollarSign, 
  School 
} from "lucide-react";

export default function FeeStructure() {
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initial state matching your Laravel Model fields
  const initialFormState = {
    school_class_id: "",
    tuition_fee: 0,
    registration_fee: 0,
    admission_fee: 0,
    lab_fee: 0,
    sports_fee: 0,
    library_fee: 0,
    medical_fee: 0,
    exam_fee: 0,
    annual_fee: 0,
    description: ""
  };

  const [formData, setFormData] = useState(initialFormState);

  // Fetch data from Database
  const fetchStructures = async () => {
    try {
      setLoading(true);
      // Replace with your actual API endpoint
      const response = await fetch('/api/fee-structures'); 
      
      if (!response.ok) {
        throw new Error('Failed to fetch fee structures');
      }

      const data = await response.json();
      setStructures(data); // Assuming API returns an array of objects
    } catch (err) {
      console.error("Error loading data:", err);
      // Optional: Add toast notification here
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStructures();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('fee') ? parseFloat(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // POST request to save to Database
      const response = await fetch('/api/fee-structures', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${token}`, // Add if you use token auth
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to create fee structure');
      }

      const savedData = await response.json();
      
      // Update UI with real data from DB
      setStructures(prev => [...prev, savedData]); 
      setShowModal(false);
      setFormData(initialFormState);
    } catch (err) {
      console.error("Error saving data:", err);
      alert("Failed to save fee structure. Check console for details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure you want to delete this fee structure?")) return;

    try {
      const response = await fetch(`/api/fee-structures/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete');

      setStructures(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("Error deleting:", err);
      alert("Failed to delete item.");
    }
  };

  // Helper to calculate total for display
  const calculateTotal = (item) => {
    const fields = [
      'tuition_fee', 'registration_fee', 'admission_fee', 
      'lab_fee', 'sports_fee', 'library_fee', 
      'medical_fee', 'exam_fee', 'annual_fee'
    ];
    return fields.reduce((acc, field) => acc + (Number(item[field]) || 0), 0);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Fee Structures</h1>
          <p className="text-slate-500">Manage fee breakdowns for different classes.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
            <Download size={18} /> Export
          </button>
          <button 
            onClick={() => { setFormData(initialFormState); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
          >
            <Plus size={18} /> Add Structure
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center text-indigo-600"><Loader2 className="animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase text-xs font-bold">
                <tr>
                  <th className="px-6 py-4">Class</th>
                  <th className="px-6 py-4">Tuition</th>
                  <th className="px-6 py-4">Admission</th>
                  <th className="px-6 py-4">Annual</th>
                  <th className="px-6 py-4">Other Charges</th>
                  <th className="px-6 py-4 text-right">Total Pkg</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {structures.length > 0 ? (
                  structures.map((item) => {
                    const total = calculateTotal(item);
                    const others = (Number(item.lab_fee) + Number(item.sports_fee) + Number(item.library_fee) + Number(item.medical_fee) + Number(item.exam_fee));
                    
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                  <School size={16} />
                              </div>
                              {/* Ensure backend sends 'school_class' relationship */}
                              <span className="font-semibold text-slate-900">
                                {item.school_class?.name || `Class ${item.school_class_id}`}
                              </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">Rs. {item.tuition_fee?.toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-600">Rs. {item.admission_fee?.toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-600">Rs. {item.annual_fee?.toLocaleString()}</td>
                        <td className="px-6 py-4 text-slate-500">
                          <span className="text-xs bg-slate-100 px-2 py-1 rounded-full border border-slate-200">
                             Rs. {others.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-emerald-600">
                          Rs. {total.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                              <button className="text-slate-400 hover:text-indigo-600 p-1.5 hover:bg-indigo-50 rounded transition-colors"><Edit size={16}/></button>
                              <button 
                                onClick={() => handleDelete(item.id)}
                                className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded transition-colors"
                              >
                                <Trash2 size={16}/>
                              </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                      No fee structures found in database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl my-8">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
                <div>
                    <h3 className="font-bold text-lg text-slate-800">New Fee Structure</h3>
                    <p className="text-xs text-slate-500">Define fees for a specific class level.</p>
                </div>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    
                    {/* Class Selection - Full Width */}
                    <div className="col-span-1 md:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">School Class</label>
                        <select 
                            name="school_class_id" 
                            value={formData.school_class_id} 
                            onChange={handleInputChange}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            required
                        >
                            <option value="">Select Class</option>
                            <option value="1">Class 1</option>
                            <option value="2">Class 2</option>
                            <option value="3">Class 3</option>
                            <option value="9">Class 9</option>
                            <option value="10">Class 10</option>
                        </select>
                    </div>

                    {/* Basic Fees */}
                    <div className="lg:col-span-3 pb-2 pt-2 border-b border-slate-100">
                        <h4 className="text-sm font-semibold text-indigo-600 flex items-center gap-2">
                            <DollarSign className="w-4 h-4" /> Basic Charges
                        </h4>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tuition Fee <span className="text-xs font-normal text-slate-400">(Monthly)</span></label>
                        <input type="number" name="tuition_fee" value={formData.tuition_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Admission Fee <span className="text-xs font-normal text-slate-400">(One-time)</span></label>
                        <input type="number" name="admission_fee" value={formData.admission_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Registration Fee <span className="text-xs font-normal text-slate-400">(One-time)</span></label>
                        <input type="number" name="registration_fee" value={formData.registration_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>

                    {/* Annual & Academic */}
                    <div className="lg:col-span-3 pb-2 pt-4 border-b border-slate-100">
                        <h4 className="text-sm font-semibold text-indigo-600 flex items-center gap-2">
                            <School className="w-4 h-4" /> Academic & Annual
                        </h4>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Annual Fee</label>
                        <input type="number" name="annual_fee" value={formData.annual_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Exam Fee</label>
                        <input type="number" name="exam_fee" value={formData.exam_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Lab Fee</label>
                        <input type="number" name="lab_fee" value={formData.lab_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>

                    {/* Facilities */}
                    <div className="lg:col-span-3 pb-2 pt-4 border-b border-slate-100">
                        <h4 className="text-sm font-semibold text-indigo-600 flex items-center gap-2">
                            <MoreHorizontal className="w-4 h-4" /> Facilities & Others
                        </h4>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Sports Fee</label>
                        <input type="number" name="sports_fee" value={formData.sports_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Library Fee</label>
                        <input type="number" name="library_fee" value={formData.library_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Medical Fee</label>
                        <input type="number" name="medical_fee" value={formData.medical_fee} onChange={handleInputChange} className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none" min="0" />
                    </div>

                    {/* Description */}
                    <div className="col-span-1 md:col-span-2 lg:col-span-3 pt-4">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Description / Notes</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleInputChange}
                            rows="2"
                            className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                            placeholder="Optional notes about this fee structure..."
                        ></textarea>
                    </div>

                </div>

                <div className="flex gap-4 pt-8 mt-4 border-t border-slate-100">
                    <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors">Cancel</button>
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-colors flex justify-center items-center gap-2"
                    >
                      {isSubmitting ? <Loader2 className="animate-spin w-5 h-5"/> : 'Save Fee Structure'}
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
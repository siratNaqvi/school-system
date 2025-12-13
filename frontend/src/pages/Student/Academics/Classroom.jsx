import { useState, useEffect } from "react";
import axiosClient from "../../../api/axiosClient";
import { User, Users, Phone, Mail, GraduationCap, School, AlertCircle } from "lucide-react";

export default function Classroom() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ teacher: {}, classmates: [], class_name: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClassroom = async () => {
      try {
        const res = await axiosClient.get("/student/classroom");
        setData(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load classroom data.");
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };
    fetchClassroom();
  }, []);

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="h-64 bg-slate-100 rounded-2xl"></div>
            <div className="lg:col-span-2 h-64 bg-slate-100 rounded-2xl"></div>
        </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm"><School size={18} /></div>
            My Classroom
        </h1>
        <p className="text-slate-500 mt-1 text-sm ml-1">
            <span className="font-semibold text-indigo-600">{data.class_name}</span> • Class Details
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3">
             <div className="p-1.5 bg-red-100 rounded-full"><AlertCircle size={16} /></div>
             <span className="font-medium text-sm">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* 1. TEACHER CARD */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 w-full h-24 bg-gradient-to-b from-indigo-50 to-white"></div>
            
            <div className="w-24 h-24 bg-white p-1.5 rounded-full shadow-lg ring-1 ring-slate-100 relative z-10 mb-4">
                <div className="w-full h-full bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                    <GraduationCap size={48} strokeWidth={1.5} />
                </div>
            </div>

            <h2 className="text-lg font-bold text-slate-900 relative z-10">{data.teacher.name}</h2>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider mb-6 relative z-10 mt-2">
                Class Teacher
            </span>

            <div className="w-full space-y-3 relative z-10">
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <Phone size={16} className="text-slate-400"/>
                    <span className="text-sm font-medium text-slate-700">{data.teacher.phone}</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <Mail size={16} className="text-slate-400"/>
                    <span className="text-sm font-medium text-slate-700 break-all">{data.teacher.email}</span>
                </div>
            </div>
        </div>

        {/* 2. CLASSMATES LIST */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                 <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><Users size={16} /></div>
                 <h2 className="font-bold text-slate-800 text-base">Classmates ({data.classmates.length})</h2>
            </div>

            {data.classmates.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                    {data.classmates.map((student) => (
                        <div key={student.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-slate-200 transition-colors group">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm ${student.gender === 'female' ? 'bg-pink-400' : 'bg-blue-400'}`}>
                                {student.name.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">{student.name}</p>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ID: <span className="font-mono">{student.admission_number}</span></p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400">
                    No classmates found.
                </div>
            )}
        </div>

      </div>
    </div>
  );
}
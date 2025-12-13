import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient";
import { 
  User, Mail, Phone, Calendar, BookOpen, Users, School, Edit, AlertCircle, BadgeCheck 
} from "lucide-react";

export default function ViewProfile() {
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axiosClient.get("/student/profile");
        const s = res.data; 
        setStudent({
          name: s.user?.name || "N/A",
          email: s.user?.email || "N/A",
          admission_number: s.admission_number,
          phone: s.parent_phone,
          dob: s.dob,
          gender: s.gender,
          parent_name: s.parent_name,
          parent_phone: s.parent_phone,
          class_name: s.section?.school_class?.name || (s.section?.school_class_id ? `Class ${s.section.school_class_id}` : "N/A"),
          section_name: s.section?.name || "N/A",
        });
      } catch (err) {
        setError("Failed to load profile data.");
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded-lg"></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 h-64 bg-slate-200 rounded-2xl"></div>
            <div className="lg:col-span-8 h-64 bg-slate-200 rounded-2xl"></div>
        </div>
    </div>
  );

  if (error || !student) {
    return (
      <div className="max-w-6xl mx-auto py-20 text-center animate-in fade-in duration-500">
         <div className="inline-flex p-4 bg-red-50 text-red-500 rounded-full mb-4"><AlertCircle size={40} /></div>
         <p className="text-slate-500 font-medium">{error || "Unable to load profile."}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow-sm"><User size={18} /></div>
              My Profile
          </h1>
          <p className="text-slate-500 mt-1 text-sm ml-1">View your personal and academic details.</p>
        </div>
        
        <button
          onClick={() => navigate("/student/profile/edit")}
          className="flex-shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-600/20 flex items-center gap-2 transition-all active:scale-95"
        >
          <Edit size={16} /> Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: IDENTITY CARD */}
        <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col items-center text-center relative overflow-hidden">
                <div className="absolute top-0 w-full h-24 bg-gradient-to-b from-indigo-50 to-white"></div>
                <div className="w-28 h-28 bg-white p-1.5 rounded-full shadow-lg ring-1 ring-slate-100 relative z-10 mb-4">
                    <div className="w-full h-full bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                        <User size={56} strokeWidth={1.5} />
                    </div>
                </div>
                <h2 className="text-lg font-bold text-slate-900 relative z-10">{student.name}</h2>
                <div className="flex items-center gap-1.5 mt-1 relative z-10">
                    <Mail size={12} className="text-slate-400" />
                    <p className="text-sm text-slate-500 font-medium">{student.email}</p>
                </div>
                <div className="mt-8 w-full space-y-3 relative z-10">
                    <div className="flex justify-between items-center bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</span>
                        <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold uppercase rounded-lg">
                            <BadgeCheck size={14} /> Active
                        </span>
                    </div>
                    {student.admission_number && (
                        <div className="flex justify-between items-center bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Admission ID</span>
                            <span className="font-mono text-sm font-bold text-slate-700 tracking-wide">{student.admission_number}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* RIGHT COLUMN: DETAILS */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                 <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><User size={16} /></div>
                 <h2 className="font-bold text-slate-800 text-base">Personal Details</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Detail label="Phone" icon={<Phone/>} value={student.phone} />
              <Detail label="Date of Birth" icon={<Calendar/>} value={student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'} />
              <Detail label="Gender" icon={<User/>} value={student.gender} />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                 <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><School size={16} /></div>
                 <h2 className="font-bold text-slate-800 text-base">Academic Info</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Detail label="Class" icon={<BookOpen/>} value={student.class_name} />
              <Detail label="Section" icon={<Users/>} value={student.section_name} />
            </div>
          </div>

           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
                 <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><Users size={16} /></div>
                 <h2 className="font-bold text-slate-800 text-base">Guardian Details</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Detail label="Parent Name" icon={<User/>} value={student.parent_name} />
              <Detail label="Parent Phone" icon={<Phone/>} value={student.parent_phone} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, icon, value }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">{label}</label>
      <div className="flex items-center gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
        <div className="text-slate-400">{icon}</div>
        <span className="font-medium text-slate-700 capitalize text-sm">{value || "—"}</span>
      </div>
    </div>
  );
}
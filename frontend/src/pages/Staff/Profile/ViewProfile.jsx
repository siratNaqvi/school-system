import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Edit, User, Mail, Calendar, Phone, Briefcase, Wallet, 
  Clock, BadgeCheck, Shield 
} from "lucide-react";

export default function ViewProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get("/staff/profile")
      .then(res => {
        setProfile(res.data.data || res.data);
      })
      .catch(err => {
        console.error("Error fetching profile:", err);
        alert("Could not load profile data.");
      })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format currency in Rs
  const formatCurrency = (amount) => `Rs ${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0)}`;

  if (loading) return (
    <div className="max-w-5xl mx-auto font-sans text-slate-800 pb-12 animate-pulse">
      <div className="flex items-center justify-between mb-8">
        <div className="h-8 w-48 bg-slate-200 rounded"></div>
        <div className="h-10 w-32 bg-slate-200 rounded-xl"></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden h-[400px]">
            <div className="h-32 bg-slate-200"></div>
          </div>
        </div>
        <div className="space-y-8">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 h-[300px]"></div>
        </div>
      </div>
    </div>
  );

  if (!profile) return (
    <div className="p-10 text-center text-slate-500">
      Profile not found.
    </div>
  );

  const user = profile.user || { name: 'Unknown', email: 'N/A' };

  return (
    <div className="max-w-5xl mx-auto font-sans text-slate-800 pb-12 animate-in fade-in duration-500">
      
      {/* --- Page Header: My Profile with logo/icon --- */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <User size={28} className="text-slate-800" />
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        </div>
        <button 
          onClick={() => navigate("/staff/profile/edit")} 
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 font-medium"
        >
          <Edit size={18} /> Edit Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- LEFT COLUMN --- */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 1. Profile Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden relative">
            <div className="h-32 bg-gradient-to-r from-slate-800 to-slate-900"></div>
            <div className="px-6 sm:px-8 pb-8">
              <div className="relative -mt-12 mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                <div className="w-24 h-24 bg-white p-1.5 rounded-2xl shadow-lg">
                  <div className="w-full h-full bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 text-3xl font-bold uppercase">
                    {user.name?.charAt(0) || "S"}
                  </div>
                </div>
                <div className="sm:mb-1">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-emerald-50 text-emerald-700 border-emerald-100">
                    <BadgeCheck size={14} className="mr-1.5" /> Active Staff
                  </span>
                </div>
              </div>
              
              <div>
                <h1 className="text-2xl sm:text-2xl font-bold text-slate-900">{user.name}</h1>
                <p className="text-slate-500 flex items-center gap-2 mt-1 text-sm sm:text-base">
                  <Mail size={16} /> {user.email}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-100 pt-8">
                <InfoItem 
                  icon={<Briefcase size={18}/>} 
                  label="Designation" 
                  value={profile.designation || "N/A"} 
                  capitalize 
                />
                <InfoItem 
                  icon={<Phone size={18}/>} 
                  label="Phone Number" 
                  value={profile.phone || "N/A"} 
                />
                <InfoItem 
                  icon={<Calendar size={18}/>} 
                  label="Joining Date" 
                  value={formatDate(profile.joining_date)} 
                />
                <InfoItem 
                  icon={<Clock size={18}/>} 
                  label="Account Created" 
                  value={formatDate(profile.created_at)} 
                />
              </div>
            </div>
          </div>

          {/* 2. Additional Information */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Shield size={24} />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Account Information</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">User ID</span>
                <p className="text-lg font-mono font-bold text-slate-900 mt-1">#{profile.user_id}</p>
              </div>
              <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Staff ID</span>
                <p className="text-lg font-mono font-bold text-slate-900 mt-1">#{profile.id}</p>
              </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT COLUMN: SALARY INFO --- */}
        <div className="space-y-8">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 lg:sticky lg:top-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                <Wallet size={20}/>
              </div>
              <h2 className="text-lg font-bold text-slate-800">Salary Info</h2>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl text-center">
                <span className="text-xs font-bold text-green-600 uppercase tracking-wider">Monthly Salary</span>
                <p className="text-3xl font-bold text-green-700 mt-2">
                  {formatCurrency(profile.salary || 0)}
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-400 uppercase">Designation</span>
                </div>
                <p className="text-lg font-bold text-slate-800 capitalize">
                  {profile.designation || "N/A"}
                </p>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-600 uppercase">Years of Service</span>
                </div>
                <p className="text-2xl font-bold text-blue-700">
                  {profile.joining_date 
                    ? Math.floor((new Date() - new Date(profile.joining_date)) / (365 * 24 * 60 * 60 * 1000))
                    : 0
                  } Year
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

const InfoItem = ({ icon, label, value, capitalize }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 text-slate-400">{icon}</div>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
      <p className={`text-base font-medium text-slate-800 mt-0.5 break-words ${capitalize ? 'capitalize' : ''}`}>
        {value || 'N/A'}
      </p>
    </div>
  </div>
);

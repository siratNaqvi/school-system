import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js";
import { 
  Save, Loader2, Phone, ArrowLeft, RefreshCw, User, Shield 
} from "lucide-react";

export default function EditProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState("");

  // 1. Fetch Profile Data
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await axiosClient.get("/staff/profile");
        const profileData = res.data.data || res.data;
        setProfile(profileData);
        setPhone(profileData.phone || "");
      } catch (error) {
        console.error("Failed to load profile", error);
        alert("Could not load profile data.");
        navigate("/staff/profile");
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };
    loadProfile();
  }, [navigate]);

  const validatePhone = (phoneNumber) => {
    if (!phoneNumber || phoneNumber.trim() === "") {
      return "Phone number cannot be empty";
    }
    if (phoneNumber.length > 20) {
      return "Phone number is too long (max 20 characters)";
    }
    if (!/^[0-9+\-\s()]+$/.test(phoneNumber)) {
      return "Phone number can only contain numbers, +, -, spaces, and ()";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate
    const validationError = validatePhone(phone);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      const res = await axiosClient.put("/staff/profile", { phone });
      const updatedProfile = res.data.data || res.data.staff;
      setProfile(updatedProfile);
      setSuccess(res.data.message || 'Profile updated successfully');
      
      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate("/staff/profile");
      }, 1500);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // --- SKELETON LOADER ---
  if (loading) return (
    <div className="max-w-4xl mx-auto pb-12 animate-pulse font-sans">
      <div className="mb-8">
        <div className="h-4 w-20 bg-slate-200 rounded mb-4"></div>
        <div className="h-8 w-48 bg-slate-200 rounded mb-2"></div>
        <div className="h-4 w-64 bg-slate-200 rounded"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 h-[350px] p-8 space-y-6">
            <div className="h-6 w-32 bg-slate-200 rounded"></div>
            <div className="grid grid-cols-2 gap-6">
              <div className="h-12 bg-slate-100 rounded-xl"></div>
              <div className="h-12 bg-slate-100 rounded-xl"></div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 h-[400px] p-6"></div>
        </div>
      </div>
    </div>
  );

  if (!profile) return null;

  const user = profile.user || { name: 'Unknown', email: 'N/A' };

  return (
    <div className="max-w-4xl mx-auto pb-12 font-sans text-slate-800 animate-in fade-in duration-500">
      
      <button 
        onClick={() => navigate("/staff/profile")} 
        className="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition font-medium group"
      >
        <ArrowLeft size={18} className="mr-1 group-hover:-translate-x-1 transition-transform" /> 
        Back to Profile
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Edit Profile</h1>
        <p className="text-slate-500 mt-1">
          Update your contact information, <span className="font-semibold text-blue-600">{user.name}</span>
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 text-green-700 flex items-center gap-2">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
          </svg>
          <span className="break-words">{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 flex items-center gap-2">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
          </svg>
          <span className="break-words">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN - Read Only Info */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Current Information (Read-Only) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2 bg-slate-50 text-slate-600 rounded-lg">
                  <User size={20}/>
                </div>
                <h2 className="text-lg font-bold text-slate-800">Current Information</h2>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                    Full Name
                  </label>
                  <div className="mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-medium break-words">
                    {user.name}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                    Email Address
                  </label>
                  <div className="mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-medium break-words">
                    {user.email}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                    Designation
                  </label>
                  <div className="mt-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-medium capitalize">
                    {profile.designation}
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <div className="flex items-start gap-2">
                  <Shield size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-blue-600 uppercase">Note</p>
                    <p className="text-sm text-blue-700 mt-1">
                      Name, email, and designation cannot be changed. Contact admin if changes are needed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - Editable */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Editable Phone Field */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:sticky lg:top-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Phone size={20}/>
                </div>
                <h2 className="text-lg font-bold text-slate-800">Update Contact</h2>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1-234-567-8900"
                    maxLength={20}
                    className="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                  />
                  <p className="mt-2 text-xs text-slate-500 ml-1">
                    Format: Numbers, +, -, spaces, and () only
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saving || !phone}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 mt-6"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin"/>
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save size={20}/>
                      Save Changes
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPhone(profile.phone || "");
                    setError("");
                    setSuccess("");
                  }}
                  className="w-full py-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16}/>
                  Reset Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
import { useState } from "react";
import { useNavigate } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext"; // UNCOMMENT THIS FOR REAL APP & DELETE MOCK BELOW
import { Lock, Eye, EyeOff, KeyRound, Loader2, ArrowLeft, ShieldCheck } from "lucide-react";

/**
 * --- MOCK HOOK FOR PREVIEW ONLY ---
 * DELETE this function in your actual project and uncomment the import above.
 */
const useAuth = () => {
  return {
    changePassword: async (current, newPass) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (current === 'password') resolve({ success: true });
          else resolve({ success: false, message: "Incorrect current password." });
        }, 1000);
      });
    }
  };
};

// Component defined OUTSIDE the main function to prevent focus loss on re-render
const InputField = ({ label, name, value, onChange, show, onToggle, placeholder }) => (
  <div className="space-y-1.5">
    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide ml-1">
      {label}
    </label>
    <div className="relative group">
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
        <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
      </div>
      <input
        type={show ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        required
        className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white transition-all duration-200"
        placeholder={placeholder || "••••••••"}
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-blue-600 cursor-pointer transition-colors focus:outline-none"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  </div>
);

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status.error) setStatus((prev) => ({ ...prev, error: '' }));
  };

  const toggleVisibility = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: false, error: '', success: '' });

    if (formData.newPassword !== formData.confirmPassword) {
      setStatus({ loading: false, error: "New passwords do not match.", success: '' });
      return;
    }
    if (formData.newPassword.length < 6) {
      setStatus({ loading: false, error: "Password must be at least 6 characters.", success: '' });
      return;
    }

    setStatus({ loading: true, error: '', success: '' });

    try {
      const res = await changePassword(formData.currentPassword, formData.newPassword);
      
      if (res && res.success) {
        setStatus({ loading: false, error: '', success: 'Password updated successfully!' });
        setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        
        // Optional: Redirect back to dashboard after 2 seconds
        // setTimeout(() => navigate(-1), 2000); 
      } else {
        setStatus({ loading: false, error: res?.message || 'Failed to update password.', success: '' });
      }
    } catch (err) {
      console.error(err);
      setStatus({ loading: false, error: 'An unexpected error occurred.', success: '' });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-100/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-300">
      
      {/* Container */}
      <div className="min-h-full w-full flex items-center justify-center p-4">

        {/* Background Shapes */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
            <div className="absolute bottom-[20%] right-[20%] w-[400px] h-[400px] bg-purple-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
        </div>

        {/* Compact Card Container */}
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-white/60 relative z-10 overflow-hidden transform transition-all">
          
          {/* Back Button */}
          <button 
              onClick={() => navigate(-1)} 
              className="absolute top-4 left-4 p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors flex items-center gap-1 group z-20"
              title="Go Back"
          >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          </button>

          {/* Compact Header */}
          <div className="pt-8 pb-4 px-6 text-center bg-gradient-to-b from-slate-50/50 to-transparent">
              <div className="mx-auto w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 shadow-sm ring-1 ring-blue-100">
                  <ShieldCheck className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Change Password</h2>
              <p className="text-slate-500 mt-1 text-sm">Keep your account secure.</p>
          </div>

          {/* Form Body */}
          <div className="px-6 pb-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {status.error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs flex items-start gap-2 animate-shake">
                  <div className="w-1.5 h-1.5 mt-1 bg-red-500 rounded-full shrink-0"></div>
                  {status.error}
                </div>
              )}

              {status.success && (
                <div className="p-3 rounded-lg bg-green-50 border border-green-100 text-green-700 text-xs flex items-start gap-2">
                  <div className="w-1.5 h-1.5 mt-1 bg-green-500 rounded-full shrink-0"></div>
                  {status.success}
                </div>
              )}

              <InputField 
                  label="Current Password" 
                  name="currentPassword" 
                  value={formData.currentPassword} 
                  onChange={handleChange}
                  show={showPasswords.current}
                  onToggle={() => toggleVisibility('current')}
                  placeholder="Current password"
              />

              <div className="space-y-4 pt-1">
                  <InputField 
                      label="New Password" 
                      name="newPassword" 
                      value={formData.newPassword} 
                      onChange={handleChange}
                      show={showPasswords.new}
                      onToggle={() => toggleVisibility('new')}
                      placeholder="Min. 6 characters"
                  />
                  
                  <InputField 
                      label="Confirm Password" 
                      name="confirmPassword" 
                      value={formData.confirmPassword} 
                      onChange={handleChange}
                      show={showPasswords.confirm}
                      onToggle={() => toggleVisibility('confirm')}
                      placeholder="Confirm new password"
                  />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex-1 py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-lg transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={status.loading}
                  className="flex-[2] py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md shadow-blue-600/10 transform transition-all duration-200 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                >
                  {status.loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 10s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 5s;
        }
        .animate-shake {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }
        @keyframes shake {
            10%, 90% { transform: translate3d(-1px, 0, 0); }
            20%, 80% { transform: translate3d(2px, 0, 0); }
            30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
            40%, 60% { transform: translate3d(4px, 0, 0); }
        }
      `}</style>
    </div>
  );
}
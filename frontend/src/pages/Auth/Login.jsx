import { useState } from "react";
// FIX: Removed .jsx extension to resolve build error
import { useAuth } from "../../context/AuthContext"; 
import { useNavigate, Link } from "react-router-dom"; // Added Link import
import { Lock, Mail, Loader2, Eye, EyeOff, GraduationCap, ArrowRight, ShieldCheck } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@school.com");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await login(email, password);

    if (res.success) {
      // Small delay for smooth UX
      setTimeout(() => {
        const role = res.role;
        if (role === 'admin') navigate("/admin/dashboard");
        else if (role === 'staff') navigate("/staff/dashboard");
        else if (role === 'student') navigate("/student/dashboard");
        else navigate("/dashboard");
      }, 800);
    } else {
      setError(res.message || "Invalid credentials.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full font-sans bg-white text-slate-800">
      
      {/* --- LEFT SIDE: BRANDING (Desktop Only) --- */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 overflow-hidden bg-slate-900 text-white">
        
        {/* Dynamic Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 z-0"></div>
        
        {/* Abstract Shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        
        {/* Content Container (z-10 puts it above background) */}
        <div className="relative z-10 h-full flex flex-col justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3 text-2xl font-bold tracking-tight">
                <div className="p-2.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 shadow-lg">
                    <GraduationCap className="h-8 w-8 text-blue-300" />
                </div>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-white">
                    School<span className="font-light text-blue-200">MS</span>
                </span>
            </div>

            {/* Hero Text */}
            <div className="space-y-6 max-w-lg">
                <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
                    Welcome to the <br/>
                    <span className="text-blue-400">Next Generation</span> <br/>
                    of Learning.
                </h1>
                <p className="text-lg text-blue-100/80 leading-relaxed font-light">
                    Streamline administration, empower faculty, and enhance the student experience with our all-in-one management platform.
                </p>
                
                {/* Feature Tags */}
                <div className="flex flex-wrap gap-3 pt-4">
                    <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm backdrop-blur-md flex items-center gap-2">
                        <ShieldCheck size={16} className="text-green-400"/> Secure Access
                    </span>
                    <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm backdrop-blur-md">
                        Real-time Data
                    </span>
                    <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm backdrop-blur-md">
                        24/7 Support
                    </span>
                </div>
            </div>

            {/* Footer */}
            <div className="text-sm text-blue-200/60 font-light flex justify-between items-end">
                <p>© 2025 Academic Systems Inc.</p>
                <p>v1.0.0</p>
            </div>
        </div>
      </div>

      {/* --- RIGHT SIDE: FORM --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-24 bg-white relative">
        
        {/* Mobile Header (Only visible on small screens) */}
        <div className="absolute top-6 left-6 lg:hidden flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg">
                <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-800">SchoolMS</span>
        </div>

        <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          <div className="text-center lg:text-left space-y-2">
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Sign in</h2>
            <p className="text-slate-500 text-lg">Access your dashboard using your email.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Error Banner */}
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm flex items-center gap-3 animate-shake">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                {error}
              </div>
            )}

            <div className="space-y-5">
                {/* Email Input */}
                <div className="group">
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Email</label>
                    <div className="relative transition-all duration-300">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                        </div>
                        <input
                            type="email"
                            required
                            placeholder="name@school.com"
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white transition-all duration-200"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                </div>

                {/* Password Input */}
                <div className="group">
                    <div className="flex justify-between items-center mb-1.5 ml-1">
                        <label className="block text-sm font-semibold text-slate-700">Password</label>
                        <Link to="/forgot-password" className="text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors">
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                        </div>
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            placeholder="••••••••"
                            className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white transition-all duration-200"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 cursor-pointer transition-colors"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-2">
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transform transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <Loader2 className="animate-spin h-5 w-5" />
                    ) : (
                        <>
                            Sign In to Dashboard <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </div>

          </form>
        </div>
      </div>
      
      {/* Animation Styles */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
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
import { useState, useRef, useEffect } from "react";
import { Bell, Menu, ChevronDown, LogOut, Lock, User, Settings } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleChangePassword = () => {
    // UPDATED: Route to the specific change-password path based on role
    const rolePrefix = user?.role || 'student';
    navigate(`/${rolePrefix}/change-password`); 
    setDropdownOpen(false);
  };

  return (
    <nav className="bg-white border-b border-gray-200 h-16 flex justify-between items-center px-6 sticky top-0 z-40 shadow-sm/30 backdrop-blur-md bg-white/90">
      
      {/* Left: Hamburger */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 p-2 rounded-lg transition-all active:scale-95"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-5" ref={dropdownRef}>
        
        {/* Notification Bell */}
        <button className="relative text-slate-400 hover:text-indigo-600 transition-colors p-1.5 rounded-full hover:bg-indigo-50">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 border-2 border-white rounded-full"></span>
        </button>

        <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

        {/* User Profile Trigger */}
        <div className="relative">
            <button 
                className={`flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full transition-all duration-200 border ${
                    dropdownOpen 
                    ? 'bg-indigo-50 border-indigo-100 ring-2 ring-indigo-100/50' 
                    : 'bg-white border-transparent hover:bg-slate-50'
                }`}
                onClick={() => setDropdownOpen(!dropdownOpen)}
            >
                {/* Avatar with Status Dot */}
                <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-0.5 shadow-sm">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                            {user?.profile_photo ? (
                                <img src={user.profile_photo} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span className="font-bold text-indigo-600 text-xs">
                                    {user?.name?.charAt(0).toUpperCase() || "U"}
                                </span>
                            )}
                        </div>
                    </div>
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                
                {/* Text Info */}
                <div className="hidden md:block text-left mr-1">
                    <p className="text-xs font-bold text-slate-700 leading-tight">{user?.name || "User"}</p>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">{user?.role || "Guest"}</p>
                </div>

                <ChevronDown 
                    size={14} 
                    className={`text-slate-400 transition-transform duration-300 ${dropdownOpen ? 'rotate-180 text-indigo-500' : ''}`} 
                />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden transform origin-top-right transition-all animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5">
                
                {/* Dropdown Header */}
                <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-base font-bold shrink-0">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                        <p className="font-bold text-sm text-slate-800 truncate">{user?.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                </div>
                
                {/* Menu Items */}
                <div className="p-1.5 space-y-0.5">
                    <button
                        onClick={handleChangePassword}
                        className="w-full text-left px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg flex items-center gap-3 transition-colors group"
                    >
                        <div className="p-1.5 bg-slate-100 text-slate-500 rounded-md group-hover:bg-white group-hover:text-indigo-600 shadow-sm transition-colors">
                            <Lock size={14} />
                        </div>
                        <div className="flex-1">
                            <span className="block text-sm">Change Password</span>
                        </div>
                    </button>
                    
                    <div className="my-1 border-t border-slate-100 mx-2"></div>

                    <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-3 transition-colors group"
                    >
                       <div className="p-1.5 bg-rose-50 text-rose-500 rounded-md group-hover:bg-white group-hover:shadow-sm transition-all">
                            <LogOut size={14} />
                       </div>
                       <span className="block font-bold text-sm">Sign Out</span>
                    </button>
                </div>
              </div>
            )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, GraduationCap, BookOpen, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const Sidebar = () => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Academics", path: "/admin/academics", icon: <BookOpen size={20} /> },
    { name: "Staff", path: "/admin/staff", icon: <Users size={20} /> },
    { name: "Students", path: "/admin/students", icon: <GraduationCap size={20} /> },
  ];

  return (
    <div className="h-screen w-64 bg-gray-900 text-white flex flex-col fixed left-0 top-0 shadow-lg z-50">
      <div className="p-6 text-2xl font-bold border-b border-gray-800 flex items-center gap-2">
        <GraduationCap className="text-blue-500" />
        <span>School<span className="text-blue-500">MS</span></span>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              location.pathname.startsWith(item.path)
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 w-full text-red-400 hover:bg-gray-800 rounded-lg">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
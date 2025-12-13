import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  CreditCard,
  Settings,
  LogOut,
  ChevronDown,
  Activity,
  School 
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Sidebar({ isOpen, onClose }) {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [openSubmenus, setOpenSubmenus] = useState({});

  const toggleSubmenu = (name) =>
    setOpenSubmenus((prev) => ({ ...prev, [name]: !prev[name] }));

  const MENU_ITEMS = {
    // --- ADMIN MENU ---
    admin: [
      { name: "Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard size={18} /> },
      { name: "Activities", path: "/admin/activities", icon: <Activity size={18} /> },

      {
        name: "Classes",
        icon: <BookOpen size={18} />,
        submenu: [
          { name: "Manage Classes", path: "/admin/classes" },
          { name: "Add Class", path: "/admin/classes/add" },
        ],
      },
      {
        name: "Sections",
        icon: <BookOpen size={18} />,
        submenu: [
          { name: "Manage Sections", path: "/admin/sections" },
          { name: "Add Section", path: "/admin/sections/add" },
        ],
      },

      {
        name: "Staff",
        icon: <Users size={18} />,
        submenu: [
          { name: "Add Staff", path: "/admin/staff/add" },
          { name: "Manage Staff", path: "/admin/staff/manage" },
          { name: "Staff Attendance", path: "/admin/staff/attendance" },
          { name: "Salary Records", path: "/admin/staff/salary" },
        ],
      },

      {
        name: "Students",
        icon: <GraduationCap size={18} />,
        submenu: [
          { name: "Register Student", path: "/admin/students/register" },
          { name: "Student List", path: "/admin/students/list" },
          { name: "Attendance", path: "/admin/students/attendance" },
        ],
      },

      {
        name: "Fee Module",
        icon: <CreditCard size={18} />,
        submenu: [
          { name: "Monthly Fee", path: "/admin/fee/monthly" },
          { name: "Challan Generation", path: "/admin/fee/challan" },
          { name: "Fee Summary Report", path: "/admin/fee/summary" },
        ],
      },
    ],
    
    // --- STAFF MENU ---
    staff: [
      { name: "Dashboard", path: "/staff/dashboard", icon: <LayoutDashboard size={18} /> },
      {
        name: "My Profile",
        icon: <Settings size={18} />,
        submenu: [
          { name: "View Profile", path: "/staff/profile" },
          { name: "Edit Profile", path: "/staff/profile/edit" },
        ],
      },
      {
        name: "Students",
        icon: <GraduationCap size={18} />,
        submenu: [
          { name: "Student List", path: "/staff/students" },
          { name: "Take Attendance", path: "/staff/students/attendance" },
        ],
      },
    ],
    
    // --- STUDENT MENU ---
    student: [
      { name: "Dashboard", path: "/student/dashboard", icon: <LayoutDashboard size={18} /> },
      
      // 1. Profile (Moved Up)
      {
        name: "Profile",
        icon: <Settings size={18} />,
        submenu: [
          { name: "View Profile", path: "/student/profile" },
          { name: "Edit Profile", path: "/student/profile/edit" },
        ],
      },

      // 2. Academics (Moved Down)
      {
        name: "Academics",
        icon: <School size={18} />,
        submenu: [
          { name: "My Classroom", path: "/student/classroom" },
        ],
      },
      
      // 3. Attendance
      {
        name: "Attendance",
        icon: <ClipboardList size={18} />,
        submenu: [
          { name: "View Attendance", path: "/student/attendance" },
        ],
      },

      // 4. Fee
      {
        name: "Fee",
        icon: <CreditCard size={18} />,
        submenu: [
          { name: "Fee Status", path: "/student/fee/status" },
          { name: "Download Challan", path: "/student/fee/challan" },
        ],
      },
    ],
  };

  const menuItems = MENU_ITEMS[user?.role] || [];

  return (
    <div
      className={`fixed top-0 left-0 h-full bg-gray-900 text-white z-50 shadow-xl transition-all duration-300 
      ${isOpen ? "w-64" : "w-64 md:w-64"} flex flex-col`}
    >
      {/* Brand */}
      <div className="p-5 text-xl font-bold border-b border-gray-800 flex items-center gap-2">
        <GraduationCap className="text-blue-500" />
        <span>School<span className="text-blue-500">MS</span></span>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-3 overflow-y-auto space-y-1">
        {menuItems.map((item) => {
          const isActive = item.path && location.pathname === item.path;
          return (
            <div key={item.name}>
              {/* Submenu Button */}
              {item.submenu ? (
                <>
                  <button
                    className={`w-full px-3 py-2 flex justify-between text-sm items-center rounded-md transition-colors
                    ${openSubmenus[item.name] ? "bg-gray-800 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`}
                    onClick={() => toggleSubmenu(item.name)}
                  >
                    <div className="flex items-center gap-2">{item.icon} {item.name}</div>
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${openSubmenus[item.name] ? "rotate-180" : ""}`}
                    />
                  </button>

                  {/* Submenu Items */}
                  {openSubmenus[item.name] && (
                    <div className="ml-6 mt-1 space-y-1 border-l-2 border-gray-800 pl-2">
                      {item.submenu.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          className={`block text-xs px-3 py-2 rounded-md transition-colors
                          ${
                            location.pathname === sub.path
                              ? "bg-blue-600 text-white font-medium"
                              : "text-gray-400 hover:bg-gray-800 hover:text-white"
                          }`}
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                // Single Link Item
                <Link
                  to={item.path}
                  className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors
                  ${isActive ? "bg-blue-600 text-white font-medium" : "text-gray-400 hover:bg-gray-800 hover:text-white"}`}
                >
                  {item.icon} {item.name}
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-800">
        <button
          className="w-full flex gap-2 items-center px-3 py-2 text-sm text-red-400 rounded-md hover:bg-gray-800 transition-colors"
          onClick={logout}
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
}
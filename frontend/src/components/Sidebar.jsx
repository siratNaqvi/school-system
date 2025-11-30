import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  CreditCard,
  FileText,
  UserPlus,
  Settings,
  LogOut
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [openSubmenus, setOpenSubmenus] = useState({});

  const toggleSubmenu = (name) =>
    setOpenSubmenus((prev) => ({ ...prev, [name]: !prev[name] }));

  const MENU_ITEMS = {
    admin: [
      { name: "Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard size={20} /> },

      {
        name: "Classes",
        icon: <BookOpen size={20} />,
        submenu: [
          { name: "Manage Classes", path: "/admin/classes" },
          { name: "Add Class", path: "/admin/classes/add" },
        ],
      },
      {
        name: "Sections",
        icon: <BookOpen size={20} />,
        submenu: [
          { name: "Manage Sections", path: "/admin/sections" },
          { name: "Add Section", path: "/admin/sections/add" },
        ],
      },

      {
        name: "Staff",
        icon: <Users size={20} />,
        submenu: [
          { name: "Add Staff", path: "/admin/staff/add" },
          { name: "Manage Staff", path: "/admin/staff/manage" },
          { name: "Staff Attendance", path: "/admin/staff/attendance" },
          { name: "Salary Records", path: "/admin/staff/salary" },
        ],
      },

      {
        name: "Students",
        icon: <GraduationCap size={20} />,
        submenu: [
          { name: "Admission", path: "/admin/students/admission" },
          { name: "Student List", path: "/admin/students/list" },
          { name: "Attendance", path: "/admin/students/attendance" },
        ],
      },

      {
        name: "Fee Module",
        icon: <CreditCard size={20} />,
        submenu: [
          { name: "Monthly Fee", path: "/admin/fee/monthly" },
          { name: "Challan Generation", path: "/admin/fee/challan" },
          { name: "Fee Summary Report", path: "/admin/fee/summary" },
        ],
      },
    ],

    staff: [
      { name: "Dashboard", path: "/staff/dashboard", icon: <LayoutDashboard size={20} /> },

      { name: "My Profile", icon: <Settings size={20} />, submenu: [
          { name: "View Profile", path: "/staff/profile" },
          { name: "Edit Profile", path: "/staff/profile/edit" },
      ]},

      { name: "Sections", icon: <BookOpen size={20} />, submenu: [
          { name: "Manage Sections", path: "/staff/sections" },
          { name: "Add Section", path: "/staff/sections/add" },
      ]},

      { name: "Students", icon: <GraduationCap size={20} />, submenu: [
          { name: "Student List", path: "/staff/students" },
          { name: "Take Attendance", path: "/staff/students/attendance" },
      ]},
    ],

    student: [
      { name: "Dashboard", path: "/student/dashboard", icon: <LayoutDashboard size={20} /> },

      { name: "My Profile", icon: <Settings size={20} />, submenu: [
          { name: "View Profile", path: "/student/profile" },
          { name: "Edit Profile", path: "/student/profile/edit" },
      ]},

      { name: "Courses", path: "/student/courses", icon: <BookOpen size={20} /> },
      { name: "Attendance", path: "/student/attendance", icon: <ClipboardList size={20} /> },
      { name: "Fee Status", path: "/student/fee", icon: <CreditCard size={20} /> },
      { name: "Download Challan", path: "/student/challan", icon: <FileText size={20} /> },
    ],
  };

  const menuItems = MENU_ITEMS[user?.role] || [];

  return (
    <div className="h-screen w-64 bg-gray-900 text-white flex flex-col fixed left-0 top-0 z-50 shadow-xl">
      <div className="p-6 text-2xl font-bold border-b border-gray-800 flex items-center gap-2">
        <GraduationCap className="text-blue-500" />
        School<span className="text-blue-500">MS</span>
      </div>

      <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = item.path && location.pathname.startsWith(item.path);

          if (item.submenu) {
            return (
              <div key={item.name}>
                <button
                  className={`w-full px-4 py-3 flex justify-between items-center rounded-lg ${
                    openSubmenus[item.name] ? "bg-gray-800" : "hover:bg-gray-800"
                  }`}
                  onClick={() => toggleSubmenu(item.name)}
                >
                  <div className="flex items-center gap-3">{item.icon} {item.name}</div>
                  <span>{openSubmenus[item.name] ? "▲" : "▼"}</span>
                </button>
                {openSubmenus[item.name] && (
                  <div className="ml-8 mt-1 space-y-1">
                    {item.submenu.map((sub) => (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        className={`block px-4 py-2 rounded-lg ${
                          location.pathname === sub.path
                            ? "bg-blue-600 text-white"
                            : "text-gray-400 hover:bg-gray-800 hover:text-white"
                        }`}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                isActive ? "bg-blue-600 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              {item.icon} {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-gray-800"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </div>
  );
}

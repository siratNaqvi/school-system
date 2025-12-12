import { useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx"; // <--- Import Navbar

export default function AdminLayout() {
  const { token, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true); // State for mobile toggle

  if (!token) return <Navigate to="/login" replace />;

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar (Responsive logic can be added here later) */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden`}>
         <Sidebar isOpen={sidebarOpen} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        
        {/* Navbar */}
        <Navbar toggleSidebar={toggleSidebar} />

        {/* Page Content */}
        <main className="p-8 flex-1 overflow-y-auto">
            <Outlet />
        </main>
      </div>
    </div>
  );
}
import { useState } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function StudentLayout() {
  const { token, user, loadingUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (loadingUser) return <LoadingSkeleton />;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (user.role !== "student") return <Navigate to={`/${user.role}/dashboard`} replace />;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 overflow-hidden`}>
         <Sidebar isOpen={sidebarOpen} />
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="p-8 flex-1 overflow-y-auto">
            <Outlet />
        </main>
      </div>
    </div>
  );
}